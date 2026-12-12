'use client';

import { useMemo, useState } from 'react';
import { useAdminNightCalendar, useMyAdminNightRequests } from '@/entities/admin-night';
import { useCreateAdminNightRequest, useResubmitAdminNightRequest } from '@/features/admin-night';
import type { AdminNightRequest } from '@/entities/admin-night';
import { useViewer } from '@/entities/user';
import {
  buildAdminNightSlots,
  buildUpcomingAdminNightSlots,
  findAdminNightSlot,
  getAdminNightDateKey,
  type AdminNightParticipationMode,
} from '@/widgets/admin-night/lib/adminNight';
import {
  buildAdminNightPreferredSlot,
  parseAdminNightTimeRange,
} from '@/widgets/admin-night/lib/adminNightTime';
import { useAdminNightDateKey } from './useAdminNightDateKey';

export function useAdminNightPage(initialDateKey: string) {
  const { isAuthenticated, user } = useViewer();
  const todayKey = useAdminNightDateKey(initialDateKey);
  const weekSlots = useMemo(() => buildAdminNightSlots(todayKey), [todayKey]);
  const upcomingSlots = useMemo(() => buildUpcomingAdminNightSlots(todayKey, 10), [todayKey]);
  const weekDates = useMemo(
    () => ({ from: weekSlots[0].date, to: weekSlots[weekSlots.length - 1].date }),
    [weekSlots]
  );
  const initialRange = useMemo(
    () => parseAdminNightTimeRange(upcomingSlots[0]?.timeLabel),
    [upcomingSlots]
  );
  const [hasPrefilledRequesterName, setHasPrefilledRequesterName] = useState(false);
  const [requesterName, setRequesterName] = useState('');
  const [taskTitle, setTaskTitle] = useState('');
  const [message, setMessage] = useState('');
  const [participationMode, setParticipationMode] =
    useState<AdminNightParticipationMode>('FLEXIBLE');
  const [selectedDate, setSelectedDate] = useState(upcomingSlots[0]?.date ?? '');
  const [timeRange, setTimeRange] = useState(initialRange);
  const [editingRequestId, setEditingRequestId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const calendar = useAdminNightCalendar(weekDates.from, weekDates.to);
  const { data: myRequests = [] } = useMyAdminNightRequests(isAuthenticated);
  const createRequestMutation = useCreateAdminNightRequest();
  const resubmitRequestMutation = useResubmitAdminNightRequest();

  if (!hasPrefilledRequesterName && !requesterName.trim() && user?.displayName) {
    setRequesterName(user.displayName);
    setHasPrefilledRequesterName(true);
  }
  if (selectedDate && !upcomingSlots.some(slot => slot.date === selectedDate)) {
    const nextSlot = upcomingSlots[0];
    setSelectedDate(nextSlot?.date ?? '');
    setTimeRange(parseAdminNightTimeRange(nextSlot?.timeLabel));
  }

  const currentUpcomingSlots = () => {
    const currentDateKey = getAdminNightDateKey(new Date());
    return currentDateKey === todayKey
      ? upcomingSlots
      : buildUpcomingAdminNightSlots(currentDateKey, 10);
  };

  const resetForm = () => {
    const currentSlots = currentUpcomingSlots();
    setRequesterName(user?.displayName ?? '');
    setTaskTitle('');
    setMessage('');
    setParticipationMode('FLEXIBLE');
    setSelectedDate(currentSlots[0]?.date ?? '');
    setTimeRange(parseAdminNightTimeRange(currentSlots[0]?.timeLabel));
    setEditingRequestId(null);
  };

  const canSubmitRequest =
    requesterName.trim().length > 0 && taskTitle.trim().length > 0 && selectedDate.length > 0;

  const handleSubmit = async () => {
    if (createRequestMutation.isPending || resubmitRequestMutation.isPending) return;
    const selectedSlot = currentUpcomingSlots().find(slot => slot.date === selectedDate) ?? null;
    if (!requesterName.trim()) {
      setStatusMessage('실명을 입력해 주세요.');
      return;
    }
    if (!taskTitle.trim()) {
      setStatusMessage('할 일을 입력해 주세요.');
      return;
    }
    if (!selectedSlot) {
      setStatusMessage('날짜를 다시 골라 주세요.');
      return;
    }

    try {
      const payload = {
        requesterName,
        taskTitle,
        message,
        participationMode,
        preferredSlot: buildAdminNightPreferredSlot(selectedSlot, timeRange),
      };

      if (editingRequestId) {
        await resubmitRequestMutation.mutateAsync({
          requestId: editingRequestId,
          ...payload,
        });
      } else {
        await createRequestMutation.mutateAsync(payload);
      }

      resetForm();
      setStatusMessage(
        editingRequestId ? '보완한 신청을 다시 보냈습니다.' : '참여 신청을 보냈습니다.'
      );
    } catch (error) {
      setStatusMessage(
        error instanceof Error
          ? error.message
          : '신청을 보내지 못했습니다. 잠시 후 다시 시도해주세요.'
      );
    }
  };

  const handleStartResubmit = (request: AdminNightRequest) => {
    const currentSlots = currentUpcomingSlots();
    setEditingRequestId(request.id);
    setRequesterName(request.requesterName);
    setTaskTitle(request.taskTitle);
    setMessage(request.message ?? '');
    setParticipationMode(request.participationMode ?? 'FLEXIBLE');
    const slot =
      currentSlots.find(item => item.date === request.preferredSlot.date) ??
      findAdminNightSlot(currentSlots, request.preferredSlot) ??
      null;
    setSelectedDate(slot?.date ?? '');
    setTimeRange(
      parseAdminNightTimeRange(
        request.preferredSlot.timeLabel,
        parseAdminNightTimeRange(slot?.timeLabel)
      )
    );
    setStatusMessage(null);
  };

  const handleCancelResubmit = () => {
    resetForm();
    setStatusMessage(null);
  };

  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
  };

  return {
    calendarEntries: calendar.data ?? [],
    calendarLoading: calendar.isFetching,
    retryCalendar: calendar.isError ? () => void calendar.refetch() : undefined,
    canSubmitRequest,
    createRequestMutation,
    editingRequestId,
    handleCancelResubmit,
    handleSelectDate,
    handleStartResubmit,
    handleSubmit,
    isAuthenticated,
    isSubmitting: createRequestMutation.isPending || resubmitRequestMutation.isPending,
    message,
    myRequests,
    participationMode,
    requesterName,
    selectedDate,
    setMessage,
    setParticipationMode,
    setRequesterName,
    setTaskTitle,
    setTimeRange,
    statusMessage,
    taskTitle,
    timeRange,
    upcomingSlots,
    weekSlots,
  };
}

'use client';

import { AdminNightRequest } from '@/entities/admin-night';
import { AdminNightParticipationMode, AdminNightSlot } from '@/widgets/admin-night/lib/adminNight';
import { AdminNightMyRequests } from './AdminNightMyRequests';
import { AdminNightRequestForm } from './request/AdminNightRequestForm';
import { AdminNightRequestGuestPrompt } from './request/AdminNightRequestGuestPrompt';

interface AdminNightRequestPanelProps {
  isAuthenticated: boolean;
  activeEditingRequestId?: string | null;
  requesterName: string;
  taskTitle: string;
  message: string;
  participationMode: AdminNightParticipationMode;
  selectedDate: string;
  startMinutes: number;
  endMinutes: number;
  dateOptions: AdminNightSlot[];
  isSubmitting: boolean;
  canSubmit: boolean;
  statusMessage: string | null;
  requests: AdminNightRequest[];
  onRequesterNameChange: (value: string) => void;
  onTaskTitleChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onParticipationModeChange: (value: AdminNightParticipationMode) => void;
  onStartResubmit: (request: AdminNightRequest) => void;
  onCancelResubmit: () => void;
  onSelectDate: (date: string) => void;
  onTimeRangeChange: (range: { startMinutes: number; endMinutes: number }) => void;
  onSubmit: () => void;
}

export function AdminNightRequestPanel({
  isAuthenticated,
  activeEditingRequestId,
  requesterName,
  taskTitle,
  message,
  participationMode,
  selectedDate,
  startMinutes,
  endMinutes,
  dateOptions,
  isSubmitting,
  canSubmit,
  statusMessage,
  requests,
  onRequesterNameChange,
  onTaskTitleChange,
  onMessageChange,
  onParticipationModeChange,
  onStartResubmit,
  onCancelResubmit,
  onSelectDate,
  onTimeRangeChange,
  onSubmit,
}: AdminNightRequestPanelProps) {
  const reviewNote = requests.find(request => request.id === activeEditingRequestId)?.reviewNote;

  return (
    <div className="min-w-0 space-y-4">
      <section
        id="admin-night-request"
        aria-labelledby="admin-night-form-title"
        className="scroll-mt-20 rounded-3xl border border-surface-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <h2
          id="admin-night-form-title"
          tabIndex={-1}
          className="scroll-mt-24 text-xl font-bold text-surface-900"
        >
          {activeEditingRequestId ? '신청 내용 보완' : '참여 신청'}
        </h2>
        {activeEditingRequestId ? (
          <p className="mt-3 break-keep wrap-anywhere rounded-2xl bg-amber-50 p-3 text-sm leading-6 text-amber-900">
            {reviewNote || '신청 내용을 확인하고 다시 보내 주세요.'}
          </p>
        ) : (
          <p className="mt-2 break-keep text-sm leading-6 text-surface-600">
            저녁 7시에 시작해요. 온라인이나 오프라인 중 편한 쪽을 골라 주세요.
          </p>
        )}
        <div className="mt-5 space-y-4">
          {isAuthenticated ? (
            <AdminNightRequestForm
              activeEditingRequestId={activeEditingRequestId}
              requesterName={requesterName}
              taskTitle={taskTitle}
              message={message}
              participationMode={participationMode}
              selectedDate={selectedDate}
              startMinutes={startMinutes}
              endMinutes={endMinutes}
              dateOptions={dateOptions}
              isSubmitting={isSubmitting}
              canSubmit={canSubmit}
              onRequesterNameChange={onRequesterNameChange}
              onTaskTitleChange={onTaskTitleChange}
              onMessageChange={onMessageChange}
              onParticipationModeChange={onParticipationModeChange}
              onCancelResubmit={onCancelResubmit}
              onSelectDate={onSelectDate}
              onTimeRangeChange={onTimeRangeChange}
              onSubmit={onSubmit}
            />
          ) : (
            <AdminNightRequestGuestPrompt />
          )}

          {statusMessage && (
            <p
              role="status"
              className="wrap-anywhere rounded-2xl border border-surface-200 bg-surface-50 px-4 py-3 text-sm leading-6 text-surface-600"
            >
              {statusMessage}
            </p>
          )}
        </div>
      </section>

      {isAuthenticated && (
        <AdminNightMyRequests
          requests={requests}
          activeEditingRequestId={activeEditingRequestId}
          onStartResubmit={request => {
            onStartResubmit(request);
            const title = document.getElementById('admin-night-form-title');
            title?.focus({ preventScroll: true });
            title?.scrollIntoView({ block: 'start' });
          }}
          onCancelResubmit={onCancelResubmit}
        />
      )}
    </div>
  );
}

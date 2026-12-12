'use client';

import {
  ADMIN_NIGHT_PARTICIPATION_OPTIONS,
  type AdminNightParticipationMode,
  type AdminNightSlot,
} from '@/widgets/admin-night/lib/adminNight';
import { AdminNightTimeRangePicker } from '@/widgets/admin-night/ui/AdminNightTimeRangePicker';

interface AdminNightRequestFormProps {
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
  onRequesterNameChange: (value: string) => void;
  onTaskTitleChange: (value: string) => void;
  onMessageChange: (value: string) => void;
  onParticipationModeChange: (value: AdminNightParticipationMode) => void;
  onCancelResubmit: () => void;
  onSelectDate: (date: string) => void;
  onTimeRangeChange: (range: { startMinutes: number; endMinutes: number }) => void;
  onSubmit: () => void;
}

export function AdminNightRequestForm({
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
  onRequesterNameChange,
  onTaskTitleChange,
  onMessageChange,
  onParticipationModeChange,
  onCancelResubmit,
  onSelectDate,
  onTimeRangeChange,
  onSubmit,
}: AdminNightRequestFormProps) {
  const choiceClass = (selected: boolean) =>
    `min-h-11 min-w-0 rounded-2xl border focus-visible:outline-2 focus-visible:outline-sky-700 active:opacity-80 px-1 py-2 text-sm font-semibold transition-colors ${
      selected
        ? 'border-surface-900 bg-surface-900 text-white'
        : 'border-surface-200 bg-white text-surface-700 hover:border-surface-400'
    }`;
  const inputClass =
    'mt-2 w-full rounded-2xl border border-surface-500/85 bg-white px-4 py-3 text-base text-surface-900 placeholder:text-surface-500';
  return (
    <form
      onSubmit={event => {
        event.preventDefault();
        if (canSubmit && !isSubmitting) onSubmit();
      }}
    >
      <fieldset
        disabled={isSubmitting}
        className="min-w-0 space-y-5 text-sm font-semibold text-surface-900"
      >
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
          <label className="min-w-0" htmlFor="admin-night-requester-name">
            실명
            <input
              id="admin-night-requester-name"
              data-testid="admin-night-request-name"
              autoComplete="name"
              maxLength={40}
              value={requesterName}
              onChange={event => onRequesterNameChange(event.target.value)}
              required
              className={inputClass}
            />
          </label>
          <label className="min-w-0" htmlFor="admin-night-task-title">
            할 일
            <input
              id="admin-night-task-title"
              data-testid="admin-night-request-title"
              maxLength={120}
              value={taskTitle}
              onChange={event => onTaskTitleChange(event.target.value)}
              required
              placeholder="예: 블로그 초안 쓰기"
              className={inputClass}
              aria-describedby="admin-night-disclosure"
            />
          </label>
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-2">진행 방식</legend>
          <div className="grid grid-cols-3 gap-1.5">
            {ADMIN_NIGHT_PARTICIPATION_OPTIONS.map(option => (
              <button
                key={option.value}
                type="button"
                data-testid={`admin-night-mode-${option.value.toLowerCase()}`}
                aria-pressed={participationMode === option.value}
                onClick={() => onParticipationModeChange(option.value)}
                className={choiceClass(participationMode === option.value)}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="min-w-0">
          <legend className="mb-2">만날 날짜</legend>
          <div className="grid grid-cols-5 gap-1.5">
            {dateOptions.map(slot => (
              <button
                key={slot.date}
                type="button"
                data-testid={`admin-night-date-option-${slot.date}`}
                aria-pressed={selectedDate === slot.date}
                onClick={() => onSelectDate(slot.date)}
                className={choiceClass(selectedDate === slot.date)}
              >
                <span className="block text-xs font-medium">
                  {slot.state === 'tonight' ? '오늘' : slot.weekday}
                </span>
                <time
                  dateTime={slot.date}
                  className="mt-1 block whitespace-nowrap text-xs tabular-nums sm:text-sm"
                >
                  {Number(slot.date.slice(5, 7))}/{Number(slot.date.slice(8))}
                </time>
              </button>
            ))}
          </div>
          {!selectedDate && (
            <p role="status" className="mt-2 text-sm text-amber-800">
              기존 신청일이 지났어요. 새 날짜를 골라 주세요.
            </p>
          )}
        </fieldset>
        <AdminNightTimeRangePicker
          startMinutes={startMinutes}
          endMinutes={endMinutes}
          onChange={onTimeRangeChange}
        />
        <label className="block" htmlFor="admin-night-message">
          남길 말 <span className="font-normal text-surface-600">(선택)</span>
          <textarea
            id="admin-night-message"
            data-testid="admin-night-request-message"
            rows={2}
            maxLength={1000}
            value={message}
            onChange={event => onMessageChange(event.target.value)}
            className={`${inputClass} block resize-y font-normal`}
          />
        </label>
        <p
          id="admin-night-disclosure"
          className="break-keep text-xs font-normal leading-5 text-surface-600"
        >
          승인되면 할 일과 일정, 진행 방식이 공개돼요. 이름은 일부만 보여요.
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            data-testid="admin-night-request-submit"
            disabled={isSubmitting || !canSubmit}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-surface-900 px-5 text-sm font-semibold text-white hover:bg-surface-800 active:bg-surface-700 focus-visible:outline-2 focus-visible:outline-primary-700 disabled:cursor-not-allowed disabled:bg-surface-200 disabled:text-surface-600"
          >
            {isSubmitting
              ? '보내는 중'
              : activeEditingRequestId
                ? '보완해서 다시 보내기'
                : '신청하기'}
          </button>
          {activeEditingRequestId && (
            <button
              type="button"
              onClick={onCancelResubmit}
              className="min-h-11 rounded-full border border-surface-200 px-4 text-sm hover:bg-surface-50"
            >
              취소
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}

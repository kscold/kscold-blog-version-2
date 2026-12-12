import type { AdminNightCalendarEntry } from '@/entities/admin-night';
import {
  type AdminNightSlot,
  describeParticipationMode,
} from '@/widgets/admin-night/lib/adminNight';

interface AdminNightCalendarProps {
  slots: AdminNightSlot[];
  entries: AdminNightCalendarEntry[];
  loading: boolean;
  onRetry?: () => void;
}

export function AdminNightCalendar({ slots, entries, loading, onRetry }: AdminNightCalendarProps) {
  return (
    <section
      id="admin-night-calendar"
      aria-labelledby="admin-night-week"
      className="scroll-mt-20 rounded-3xl border border-surface-200 bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="admin-night-week" className="text-xl font-bold text-surface-900">
          이번 주 일정
        </h2>
        <span className="text-xs tabular-nums text-surface-600">
          {slots[0].dateLabel} ~ {slots[slots.length - 1].dateLabel}
        </span>
      </div>
      {onRetry && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 text-sm text-surface-700"
        >
          일정을 불러오지 못했어요.
          <button
            type="button"
            disabled={loading}
            onClick={onRetry}
            className="min-h-11 font-semibold underline active:text-sky-800 disabled:opacity-50"
          >
            다시 불러오기
          </button>
        </div>
      )}
      {loading && !entries.length && (
        <p role="status" className="text-sm text-surface-600">
          일정 확인 중
        </p>
      )}
      <div className="grid grid-cols-7 gap-1">
        {slots.map(slot => {
          const today = slot.state === 'tonight';
          return (
            <time
              key={slot.date}
              dateTime={slot.date}
              data-testid={today ? 'admin-night-slot-tonight' : undefined}
              data-date={slot.date}
              aria-current={today ? 'date' : undefined}
              className={`flex flex-col items-center gap-1 rounded-2xl py-2 tabular-nums ${today ? 'bg-surface-900 text-white' : 'text-surface-600'}`}
            >
              <span className="text-xs">{slot.weekday}</span>
              <span className="text-sm font-semibold">{Number(slot.date.slice(8))}</span>
            </time>
          );
        })}
      </div>
      {!onRetry && !loading && entries.length === 0 && (
        <p className="mt-4 border-t border-surface-100 pt-4 text-sm text-surface-600">
          이번 주에 확정된 일정이 없어요.
        </p>
      )}
      {slots.map(slot => {
        const dayEntries = entries.filter(entry => entry.scheduledSlot?.date === slot.date);
        if (!dayEntries.length) return null;
        return (
          <article
            key={slot.slotKey}
            data-date={slot.date}
            className="mt-4 space-y-2 border-t border-surface-100 pt-4 text-sm text-surface-700"
          >
            <h3 className="font-semibold text-sky-800">
              {slot.dateLabel} ({slot.weekday})
            </h3>
            <ul className="w-full space-y-3 wrap-anywhere">
              {dayEntries.map(entry => (
                <li key={entry.id}>
                  <p className="font-semibold">{entry.taskTitle}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    <span>{entry.scheduledSlot?.timeLabel}</span>
                    <span>{entry.requesterLabel}</span>
                    <span>{describeParticipationMode(entry.participationMode)}</span>
                  </p>
                </li>
              ))}
            </ul>
          </article>
        );
      })}
    </section>
  );
}

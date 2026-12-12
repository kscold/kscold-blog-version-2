'use client';

import {
  ADMIN_NIGHT_REQUEST_END_MINUTES,
  ADMIN_NIGHT_REQUEST_MIN_DURATION,
  ADMIN_NIGHT_REQUEST_START_MINUTES,
  ADMIN_NIGHT_REQUEST_STEP_MINUTES,
  clampAdminNightTimeRange,
  formatAdminNightTime,
  formatAdminNightTimeRange,
} from '@/widgets/admin-night/lib/adminNightTime';

interface AdminNightTimeRangePickerProps {
  startMinutes: number;
  endMinutes: number;
  onChange: (next: { startMinutes: number; endMinutes: number }) => void;
}

export function AdminNightTimeRangePicker({
  startMinutes,
  endMinutes,
  onChange,
}: AdminNightTimeRangePickerProps) {
  const earliestEnd = ADMIN_NIGHT_REQUEST_START_MINUTES + ADMIN_NIGHT_REQUEST_MIN_DURATION;
  const totalWindow = ADMIN_NIGHT_REQUEST_END_MINUTES - earliestEnd;
  const endPercent = ((endMinutes - earliestEnd) / totalWindow) * 100;

  const handleEndChange = (value: number) => {
    onChange(
      clampAdminNightTimeRange({
        startMinutes: ADMIN_NIGHT_REQUEST_START_MINUTES,
        endMinutes: value,
      })
    );
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="admin-night-end">종료 시간</label>
        <span
          data-testid="admin-night-range-summary"
          className="inline-flex items-center rounded-full border border-surface-200 bg-white px-3 py-1.5 text-sm font-bold text-surface-900"
        >
          {formatAdminNightTimeRange(startMinutes, endMinutes)}
        </span>
      </div>

      <div className="mt-1">
        <div className="relative h-10">
          <div className="absolute left-0 right-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-surface-200" />
          <div
            className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-surface-900"
            style={{
              left: '0%',
              width: `${endPercent}%`,
            }}
          />

          <input
            type="range"
            id="admin-night-end"
            aria-valuetext={formatAdminNightTime(endMinutes)}
            min={earliestEnd}
            max={ADMIN_NIGHT_REQUEST_END_MINUTES}
            step={ADMIN_NIGHT_REQUEST_STEP_MINUTES}
            value={endMinutes}
            data-testid="admin-night-range-end"
            onChange={event => handleEndChange(event.currentTarget.valueAsNumber)}
            className="admin-night-range-slider"
          />
        </div>

        <div
          aria-hidden="true"
          className="flex justify-between text-xs font-medium tabular-nums text-surface-600"
        >
          {[earliestEnd, earliestEnd + 60, earliestEnd + 120, ADMIN_NIGHT_REQUEST_END_MINUTES].map(
            minutes => (
              <span key={minutes}>{formatAdminNightTime(minutes)}</span>
            )
          )}
        </div>
      </div>
    </div>
  );
}

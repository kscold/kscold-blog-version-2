import { CalendarClock } from 'lucide-react';
import type { TimedJob } from '../../lib/jobDates';
import { defaults, type JobFilter } from '../../lib/jobFilters';
import { matchesHiring } from '../../lib/jobHiring';

interface Props {
  rows: TimedJob[];
  value: JobFilter;
  change: (update: Partial<JobFilter>) => void;
}

function upcoming(rows: TimedJob[]) {
  const days = new Map<string, string[]>();
  const due = rows.filter(row => row.timing.soon);
  for (const {
    timing: { day },
    posting,
  } of due) {
    if (!days.has(day)) days.set(day, []);
    days.get(day)?.push(posting.deadline.slice(11));
  }
  return { total: due.length, days: [...days].sort(([a], [b]) => a.localeCompare(b)) };
}

function timeRange(values: string[]) {
  if (values.some(time => !time)) return '시각 미표기';
  const times = [...new Set(values)].sort();
  return times.length === 1 ? times[0] : times[0] + '~' + times.at(-1);
}

export function JobDeadlineBar({ rows, value, change }: Props) {
  const { days, total } = upcoming(rows.filter(row => matchesHiring(row.posting, value)));
  const selected = value.deadline === 'SOON';
  if (value.view === 'archive' || (!total && !selected)) return null;
  function choose(day: string) {
    const { fit, hiring, english, certificate, experience } = value;
    const base = { ...defaults, fit, hiring, english, certificate, experience };
    if (selected && day === value.day)
      return change({
        ...base,
        view: fit || hiring || english || certificate || experience ? 'candidates' : 'all',
      });
    change({ ...base, view: 'candidates', sort: 'deadline', deadline: 'SOON', day });
  }
  const button =
    'inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold tabular-nums transition-colors focus-visible:-outline-offset-2';
  return (
    <nav
      aria-label="다가오는 마감"
      className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-surface-700"
    >
      <button
        type="button"
        aria-pressed={selected && !value.day}
        onClick={() => choose('')}
        className={
          button +
          ' bg-amber-50 text-amber-900 hover:bg-amber-100 aria-pressed:bg-amber-900 aria-pressed:text-white'
        }
      >
        <CalendarClock size={17} aria-hidden /> 14일 내 마감 <strong>{total}건</strong>
      </button>
      <div className="flex min-w-0 max-w-full gap-1 overflow-x-auto">
        {days.map(([day, times]) => (
          <button
            type="button"
            key={day}
            aria-pressed={selected && value.day === day}
            onClick={() => choose(day)}
            className={
              button +
              ' flex-col gap-y-0 py-1 hover:bg-surface-100 aria-pressed:bg-surface-900 aria-pressed:text-white'
            }
          >
            <span>
              <time dateTime={day}>{day.slice(5).replace('-', '.')}</time>{' '}
              <span className="text-xs">{times.length}건</span>
            </span>
            <span className="text-xs font-medium">{timeRange(times)}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}

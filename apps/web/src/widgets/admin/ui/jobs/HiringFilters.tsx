import { useState } from 'react';
import { ChevronDown, MessagesSquare } from 'lucide-react';
import type { TimedJob } from '../../lib/jobDates';
import { defaults, inView, matchesDeadline, type JobFilter } from '../../lib/jobFilters';
import {
  hiringDefaults,
  interviewsFirst,
  matchesHiring,
  experienceOptions,
} from '../../lib/jobHiring';
import { CERTIFICATES, ENGLISH, FIT, HIRING } from '../../model/jobHiring';

interface Props {
  rows: TimedJob[];
  value: JobFilter;
  change: (update: Partial<JobFilter>) => void;
  select: string;
}

const fields = [
  ['hiring', '전형 방식', HIRING],
  ['english', '영어 요건', { LOW: '미표기·우대', ...ENGLISH }],
  ['certificate', '자격증 요건', { LOW: '미표기·우대·대체', ...CERTIFICATES }],
  ['experience', '최소 경력', experienceOptions],
  ['fit', '직무 적합도', FIT],
] as const;

export function hasHiringFilters(value: JobFilter) {
  return fields.some(([name]) => value[name]);
}

function InterviewButton({ rows, value, change }: Omit<Props, 'select'>) {
  const active =
    value.view === 'candidates' && fields.every(([key]) => value[key] === interviewsFirst[key]);
  const preset: JobFilter = { ...defaults, view: 'candidates', ...interviewsFirst };
  if (value.deadline === 'SOON') {
    preset.deadline = value.deadline;
    preset.day = value.day;
    preset.sort = 'deadline';
  }
  const matching = rows.filter(
    row =>
      inView(row, 'candidates') &&
      matchesDeadline(row, preset) &&
      matchesHiring(row.posting, preset)
  );
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => change(active ? hiringDefaults : preset)}
      className="flex lg:self-end min-h-11 min-w-0 items-center justify-center gap-1 rounded-lg bg-teal-50 px-1 text-sm font-semibold text-teal-900 hover:bg-teal-100 aria-pressed:bg-teal-800 aria-pressed:text-white"
    >
      <MessagesSquare size={16} aria-hidden className="max-[360px]:hidden" />
      면접 우선 <strong className="tabular-nums">{matching.length}건</strong>
    </button>
  );
}

export function HiringFilters({ rows, value, change, select }: Props) {
  const [expanded, setExpanded] = useState(false);
  const count = fields.filter(([name]) => value[name]).length;
  return (
    <>
      <InterviewButton rows={rows} value={value} change={change} />
      <button
        type="button"
        aria-controls="job-hiring-filters"
        aria-expanded={expanded}
        onClick={() => setExpanded(current => !current)}
        className="flex min-h-11 items-center justify-center gap-1 rounded-lg border border-surface-300 bg-white text-sm font-semibold text-surface-800 lg:hidden"
      >
        지원 조건 {count || null}
        <ChevronDown size={16} aria-hidden className={expanded ? 'rotate-180' : ''} />
      </button>
      <div id="job-hiring-filters" className={expanded ? 'contents' : 'hidden lg:contents'}>
        {fields.map(([name, label, options]) => (
          <label
            key={name}
            className={
              'grid min-w-0 gap-1 text-xs font-semibold text-surface-600' +
              (name === 'fit' ? ' col-span-2 lg:col-span-1' : '')
            }
          >
            <span>{label}</span>
            <select
              className={select + ' !min-h-11 max-[361px]:!px-1.5 max-[361px]:!text-xs'}
              aria-label={label}
              value={value[name]}
              onChange={e => change({ [name]: e.target.value })}
            >
              <option value="">전체</option>
              {Object.entries(options).map(([key, text]) => (
                <option key={key} value={key}>
                  {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    </>
  );
}

import { useState } from 'react';
import { Archive, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  defaults,
  inView,
  jobChannel,
  sorts,
  views,
  type JobFilter,
  type View,
} from '../../lib/jobFilters';
import type { TimedJob } from '../../lib/jobDates';
import { DEADLINES, STAGES } from '../../model/jobTypes';
import { HiringFilters, hasHiringFilters } from './HiringFilters';

type Props = { rows: TimedJob[]; value: JobFilter; change: (update: Partial<JobFilter>) => void };
const select =
  'flex items-center justify-between min-w-0 w-full rounded-lg bg-white px-3 text-sm font-semibold text-surface-700';
const tone: Record<View, string> = {
  all: 'text-surface-900',
  candidates: 'text-surface-800',
  referred: 'text-teal-700',
  applied: 'text-sky-700',
  waiting: 'text-amber-700',
  rejected: 'text-rose-700',
  archive: 'text-surface-600',
};

export function JobViews({ rows, value, change }: Props) {
  return (
    <nav
      aria-label="공고 모아보기"
      className="grid grid-cols-3 overflow-hidden rounded-lg border border-surface-200 bg-white sm:grid-cols-6"
    >
      {(Object.keys(views) as View[])
        .filter(k => k !== 'archive')
        .map(key => {
          const current = value.view === key;
          return (
            <button
              type="button"
              key={key}
              aria-pressed={current}
              className={`flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-x-1.5 px-1.5 text-center transition-colors focus-visible:-outline-offset-4 sm:block sm:py-4 ${current ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-50'}`}
              onClick={() => change({ ...defaults, view: key })}
            >
              <span className="block text-xs font-semibold sm:text-sm">{views[key]}</span>
              <span
                className={`block text-base font-bold tabular-nums sm:mt-1 sm:text-2xl ${current ? 'text-white' : tone[key]}`}
              >
                {rows.filter(row => inView(row, key)).length}
              </span>
            </button>
          );
        })}
    </nav>
  );
}

export function ArchiveView({ rows, value, change }: Props) {
  const selected = value.view === 'archive';
  return (
    <button
      type="button"
      onClick={() => change({ ...defaults, view: selected ? 'all' : 'archive' })}
      aria-pressed={selected}
      title="보관함"
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-1 text-sm font-bold sm:px-3 ${selected ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-100'}`}
    >
      <Archive size={17} aria-hidden />
      <span className="max-sm:sr-only">보관함 {rows.filter(r => r.progress.archived).length}</span>
    </button>
  );
}

function JobSearch({ value, change }: Pick<Props, 'value' | 'change'>) {
  return (
    <div className="relative flex min-w-0 flex-1 items-center">
      <Search
        size={17}
        aria-hidden
        className="pointer-events-none absolute left-3 text-surface-500"
      />
      <input
        aria-label="공고 검색"
        placeholder="회사·직무 검색"
        title="회사, 직무, 추천인, 파일명 검색"
        maxLength={100}
        autoComplete="off"
        className="min-h-11 w-full min-w-0 rounded-lg bg-white pr-10 pl-10 text-sm text-surface-900"
        value={value.query}
        onChange={e => change({ query: e.target.value })}
      />
      {value.query && (
        <button
          type="button"
          aria-label="검색어 지우기"
          title="검색어 지우기"
          className="absolute right-0 grid size-10 place-items-center"
          onClick={() => change({ query: '' })}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

function JobSort({ value, change }: Pick<Props, 'value' | 'change'>) {
  return (
    <div className="min-w-0">
      <select
        aria-label="정렬"
        className={select}
        value={value.sort}
        onChange={e => change({ sort: e.target.value as JobFilter['sort'] })}
      >
        {Object.entries(sorts).map(([id, label]) => (
          <option key={id} value={id}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
}

function MoreFilters({ rows, value, change }: Props) {
  const [expanded, setExpanded] = useState(false);
  const active = !!(value.channel || value.stage);
  const channels = Array.from(
    new Set(
      rows
        .filter(row => inView(row, value.view))
        .map(jobChannel)
        .filter(Boolean)
    )
  ).sort();
  return (
    <>
      <div className="col-span-2 flex min-w-0 items-center gap-2">
        <JobSearch value={value} change={change} />
        <button
          type="button"
          aria-label="단계 및 경로 필터"
          title="단계 및 경로 필터"
          aria-expanded={expanded}
          aria-controls="more-job-filters"
          onClick={() => setExpanded(previous => !previous)}
          className={`grid size-11 place-items-center rounded-lg border border-surface-300 lg:hidden ${expanded || active ? 'bg-surface-900 text-white' : 'bg-white text-surface-700'}`}
        >
          <SlidersHorizontal size={17} aria-hidden />
        </button>
      </div>
      <div id="more-job-filters" className={expanded ? 'contents' : 'hidden lg:contents'}>
        <select
          aria-label="진행 단계"
          className={select}
          value={value.stage}
          onChange={e => change({ stage: e.target.value })}
        >
          <option value="">전체 단계</option>
          {Object.entries(STAGES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
        <select
          aria-label="지원 경로"
          className={select}
          value={value.channel}
          onChange={e => change({ channel: e.target.value })}
        >
          <option value="">전체 경로</option>
          {channels.map(name => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </>
  );
}

export function JobFilters(props: Props) {
  const { value, change } = props;
  return (
    <div className="grid min-w-0 grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-[minmax(8rem,1fr)_repeat(5,minmax(0,10rem))]">
      <MoreFilters {...props} />
      <select
        aria-label="마감 필터"
        className={select}
        value={value.deadline}
        onChange={event =>
          change({ deadline: event.target.value as JobFilter['deadline'], day: '' })
        }
      >
        <option value="">전체 마감</option>
        {value.deadline === 'SOON' && (
          <option value="SOON">
            {value.day ? value.day.slice(5).replace('-', '.') + ' 마감' : '14일 내 마감'}
          </option>
        )}
        {Object.entries(DEADLINES).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </select>
      <JobSort value={value} change={change} />
      <HiringFilters {...props} select={select} />
    </div>
  );
}

export function ResetFilters({ value, change }: Pick<Props, 'value' | 'change'>) {
  if (
    !value.query &&
    !value.stage &&
    !value.channel &&
    !value.deadline &&
    !hasHiringFilters(value) &&
    value.sort === defaults.sort
  )
    return null;
  return (
    <button
      type="button"
      className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-surface-600"
      onClick={() => change({ ...defaults, view: value.view })}
    >
      <RotateCcw size={14} /> 필터 초기화
    </button>
  );
}

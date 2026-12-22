import { Archive, RotateCcw, Search, X } from 'lucide-react';
import {
  defaults,
  inView,
  jobChannel,
  sorts,
  views,
  type JobFilter,
  type View,
} from '../../lib/jobFilters';
import { STAGES, type JobRow } from '../../model/jobTypes';

type Props = { rows: JobRow[]; value: JobFilter; change: (update: Partial<JobFilter>) => void };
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
              className={`group min-w-0 px-2 py-3 text-center transition-colors focus-visible:-outline-offset-4 sm:py-4 ${current ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-50'}`}
              onClick={() => change({ ...defaults, view: key })}
            >
              <span className="block text-xs font-semibold sm:text-sm">{views[key]}</span>
              <span
                className={`mt-1 block text-xl font-bold tabular-nums sm:text-2xl ${current ? 'text-white' : tone[key]}`}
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
      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-bold ${selected ? 'bg-surface-900 text-white' : 'text-surface-600 hover:bg-surface-100'}`}
    >
      <Archive size={16} aria-hidden /> 보관함 {rows.filter(r => r.progress.archived).length}
    </button>
  );
}

function JobSearch({ value, change }: Pick<Props, 'value' | 'change'>) {
  return (
    <div className="relative col-span-2 flex min-w-0 items-center lg:col-span-1">
      <Search
        size={17}
        aria-hidden
        className="pointer-events-none absolute left-3 text-surface-500"
      />
      <input
        aria-label="공고 검색"
        placeholder="회사, 직무, 추천인, 파일명"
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

export function JobSort({ value, change }: Pick<Props, 'value' | 'change'>) {
  return (
    <div className="w-36">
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

export function JobFilters({ rows, value, change }: Props) {
  const channels = Array.from(
    new Set(
      rows
        .filter(row => inView(row, value.view))
        .map(jobChannel)
        .filter(Boolean)
    )
  ).sort();
  const filtered = value.query || value.stage || value.channel || value.sort !== defaults.sort;
  return (
    <div className="space-y-2">
      <div className="grid min-w-0 grid-cols-2 gap-2 lg:grid-cols-[minmax(14rem,1fr)_repeat(2,minmax(0,12rem))]">
        <JobSearch value={value} change={change} />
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
      {filtered && (
        <button
          type="button"
          className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-surface-600"
          onClick={() => change({ ...defaults, view: value.view })}
        >
          <RotateCcw size={14} /> 필터 초기화
        </button>
      )}
    </div>
  );
}

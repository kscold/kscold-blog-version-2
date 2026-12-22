import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Star } from 'lucide-react';

import { jobDate, type TimedJob } from '../../lib/jobDates';
import { jobChannel, pageSize } from '../../lib/jobFilters';
import { HiringLine } from './JobHiring';
import { DEADLINES, isApplied, STAGES, type JobRow, type Stage } from '../../model/jobTypes';

const styles: Record<Stage, string> = {
  SAVED: 'bg-surface-100 text-surface-700',
  PREPARING: 'bg-teal-50 text-teal-800',
  SUBMITTED: 'bg-amber-50 text-amber-800',
  SCREENED: 'bg-sky-50 text-sky-800',
  TEST: 'bg-sky-50 text-sky-800',
  INTERVIEW: 'bg-sky-50 text-sky-800',
  OFFER: 'bg-emerald-50 text-emerald-800',
  HIRED: 'bg-emerald-50 text-emerald-800',
  SCREEN_REJECTED: 'bg-rose-50 text-rose-800',
  REJECTED: 'bg-rose-50 text-rose-800',
  WITHDRAWN: 'bg-surface-100 text-surface-600',
  CLOSED: 'bg-surface-100 text-surface-600',
};

export function StageBadge({ stage }: { stage: Stage }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap ${styles[stage]}`}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {STAGES[stage]}
    </span>
  );
}

function Schedule({ row }: { row: TimedJob }) {
  const { posting: p, progress: s, timing } = row;
  if (s.appliedAt)
    return <span className="tabular-nums">지원 {jobDate(s.appliedAt).slice(0, 10)}</span>;
  if (!p.deadline)
    return (
      <span className="text-surface-600">{DEADLINES[timing.closed ? 'CLOSED' : timing.type]}</span>
    );
  return (
    <span className="flex flex-wrap items-center gap-x-2 tabular-nums">
      <time dateTime={p.deadline} className="whitespace-nowrap">
        {jobDate(p.deadline)}
      </time>
      {timing.closed && <strong className="text-surface-600">마감</strong>}
      {timing.soon && <strong className="text-amber-800">{timing.countdown}</strong>}
    </span>
  );
}

function Materials({ row }: { row: JobRow }) {
  const submitted = isApplied(row.progress.stage);
  const files = row.materials.filter(m => m.purpose === (submitted ? 'SENT' : 'PREPARATION'));
  const names = files.filter(m => !m.url);
  const links = files.length - names.length;
  if (!files.length)
    return (
      <span className="text-surface-500">{submitted ? '제출 자료 미기록' : '준비본 없음'}</span>
    );
  return (
    <span className="grid min-w-0 gap-0.5 text-surface-700">
      <span className="inline-flex items-center gap-1">
        <FileText size={14} aria-hidden />
        {submitted ? '제출' : '준비'} {names.length > 0 && ` ${names.length}건`}
        {links > 0 && ` 링크 ${links}건`}
      </span>
      {names.length > 0 && (
        <span
          className="truncate text-xs font-semibold text-sky-800"
          title={names.map(m => m.label).join(', ')}
        >
          {names[0].label}
        </span>
      )}
    </span>
  );
}

function Entry({ row, open }: { row: TimedJob; open: () => void }) {
  const { posting: p, progress: s } = row;
  return (
    <li className="group relative border-b border-surface-200 bg-white transition-colors hover:bg-surface-50">
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-3 py-4 text-xs text-surface-600 sm:px-4 xl:grid-cols-[minmax(0,2fr)_9rem_11rem_minmax(0,1.3fr)_2.5rem] xl:gap-4 xl:text-sm">
        <div className="min-w-0">
          <button
            onClick={open}
            type="button"
            aria-label={p.company + ' ' + p.position + ' 상세'}
            className="flex items-center gap-1.5 text-left text-base font-bold text-surface-900 after:absolute after:inset-0 after:content-['']"
          >
            {p.starred && (
              <Star
                size={15}
                aria-label="우선 검토"
                className="shrink-0 fill-amber-400 text-amber-600"
              />
            )}
            <span className="min-w-0 [overflow-wrap:anywhere]">{p.company}</span>
          </button>
          <div className="mt-1 text-sm text-surface-700 [overflow-wrap:anywhere]">{p.position}</div>
          <div className="hidden xl:block">
            <HiringLine posting={p} />
          </div>
        </div>
        <div className="space-y-1.5 text-right xl:text-left">
          <StageBadge stage={s.stage} />
          <div className="max-w-28 [overflow-wrap:anywhere]">{jobChannel(row) || '경로 미정'}</div>
        </div>
        <div className="col-span-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 xl:col-span-1 xl:grid">
          <div className="w-full xl:hidden">
            <HiringLine posting={p} />
          </div>
          <Schedule row={row} />
          <Materials row={row} />
        </div>
        <div className="min-w-0 space-y-1">
          {p.referrer && (
            <p className="font-bold text-teal-800 [overflow-wrap:anywhere]">{p.referrer} 추천</p>
          )}
          {s.nextAt && <p className="font-semibold text-sky-800">{jobDate(s.nextAt)}</p>}
          <p className="line-clamp-2 leading-5 [overflow-wrap:anywhere]">
            {s.nextStep || p.location || '일정 미정'}
          </p>
        </div>
        {p.url ? (
          <a
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            title="원문 공고"
            aria-label={p.company + ' 공고 원문'}
            className="relative grid size-10 place-items-center justify-self-end rounded-lg text-surface-600 hover:bg-surface-100 hover:text-surface-900"
          >
            <ArrowUpRight size={19} aria-hidden />
          </a>
        ) : (
          <ChevronRight aria-hidden className="justify-self-end" size={17} />
        )}
      </div>
    </li>
  );
}

export function JobList({ rows, open }: { rows: TimedJob[]; open: (id: string) => void }) {
  return (
    <div className="overflow-hidden rounded-lg border border-surface-200">
      <div
        aria-hidden
        className="hidden grid-cols-[minmax(0,2fr)_9rem_11rem_minmax(0,1.3fr)_2.5rem] gap-4 border-b border-surface-200 bg-surface-50 px-4 py-3 text-xs font-bold text-surface-600 xl:grid"
      >
        <span>회사 · 직무</span>
        <span>단계 · 경로</span>
        <span>지원일 / 마감 · 자료</span>
        <span>다음 할 일</span>
        <span>원문</span>
      </div>
      <ul aria-label="공고 목록" className="[&>li:last-child]:border-0">
        {rows.map(row => (
          <Entry key={row.id} row={row} open={() => open(row.id)} />
        ))}
      </ul>
    </div>
  );
}

export function JobPager({
  page,
  total,
  move,
}: {
  page: number;
  total: number;
  move: (page: number) => void;
}) {
  const last = Math.ceil(total / pageSize);
  if (last < 2) return null;
  const icon =
    'grid size-11 place-items-center rounded-lg border border-surface-200 bg-white hover:bg-surface-100 disabled:opacity-40';
  return (
    <nav
      aria-label="공고 페이지"
      className="flex items-center justify-center gap-4 text-sm text-surface-700"
    >
      <button
        type="button"
        className={icon}
        title="이전 페이지"
        aria-label="이전 페이지"
        disabled={page === 0}
        onClick={() => move(page - 1)}
      >
        <ChevronLeft size={17} />
      </button>
      <span className="font-bold tabular-nums">
        {page + 1} / {last}
      </span>
      <button
        type="button"
        className={icon}
        title="다음 페이지"
        aria-label="다음 페이지"
        disabled={page + 1 === last}
        onClick={() => move(page + 1)}
      >
        <ChevronRight size={17} />
      </button>
    </nav>
  );
}

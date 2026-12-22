'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { BriefcaseBusiness, LockKeyhole, Plus, RefreshCw } from 'lucide-react';
import { useAuthStore } from '@/entities/user';
import { ADMIN_JOBS } from '@/shared/config/adminNavigation';
import Button from '@/shared/ui/Button';
import { fetchJobRows } from '../../api/jobsApi';
import { documentErrorMessage } from '../../lib/adminDocuments';
import { koreanTime, withTiming } from '../../lib/jobDates';
import { defaults, pageSize, selectRows, views, type JobFilter } from '../../lib/jobFilters';
import { STAGES, type JobDetail } from '../../model/jobTypes';
import { AdminDocumentAccessGate } from '../documents/AdminDocumentAccessGate';
import { JobDialog } from './JobDialog';
import { JobDeadlineBar } from './JobDeadlineBar';
import { JobList, JobPager } from './JobList';
import { JobFilters, JobViews, ArchiveView, ResetFilters } from './JobFilters';

export function JobApplications() {
  return (
    <AdminDocumentAccessGate redirect={ADMIN_JOBS.href}>
      <Workspace />
    </AdminDocumentAccessGate>
  );
}

function useBoard(now: string) {
  const owner = useAuthStore(s => s.user?.id ?? '');
  const client = useQueryClient();
  const [value, filter] = useState(defaults);
  const [page, setPage] = useState(0);
  const [pane, open] = useState<string | null>(null);
  const [notice, notify] = useState('');
  const queryKey = ['admin-jobs', owner];
  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => fetchJobRows(signal),
    retry: false,
    gcTime: 0,
    enabled: !!owner,
    refetchOnWindowFocus: true,
  });
  const rows = (query.data ?? []).map(row => withTiming(row, now));
  const selected = selectRows(rows, value);
  const current = Math.min(page, Math.max(0, Math.ceil(selected.length / pageSize) - 1));
  function change(update: Partial<JobFilter>) {
    notify('');
    setPage(0);
    filter({ ...value, ...update });
  }
  function saved(job: JobDetail) {
    open(null);
    const previous = rows.find(row => row.id === job.id);
    const status = job.progress.archived ? '보관함' : STAGES[job.progress.stage];
    notify(job.posting.company + ' · ' + status + ' 저장 완료');
    if (!previous) {
      const index = selectRows([...rows, withTiming(job, now)], defaults).findIndex(
        row => row.id === job.id
      );
      setPage(Math.floor(index / pageSize));
      filter(defaults);
    }
    void client.invalidateQueries({ queryKey });
  }
  return {
    owner,
    query,
    rows,
    selected,
    value,
    change,
    current,
    setPage,
    pane,
    open,
    notice,
    saved,
  };
}
type Board = ReturnType<typeof useBoard>;

function Heading({ board: b }: { board: Board }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-1 gap-y-2">
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-3">
        <h1 className="text-xl font-extrabold text-surface-900 sm:text-3xl">채용 공고</h1>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-surface-600">
          <LockKeyhole size={14} aria-hidden />
          비공개
        </span>
      </div>
      <div className="flex min-w-0 items-center gap-0.5 sm:gap-2">
        <ArchiveView rows={b.rows} value={b.value} change={b.change} />
        <button
          className="mr-auto grid size-11 shrink-0 place-items-center rounded-lg text-surface-700 hover:bg-surface-100"
          disabled={b.query.isFetching}
          aria-label="새로고침"
          title="새로고침"
          onClick={() => void b.query.refetch()}
        >
          <RefreshCw className={b.query.isFetching ? 'animate-spin' : ''} aria-hidden size={17} />
        </button>
        <Button
          type="button"
          title="공고 등록"
          size="sm"
          className="min-h-11 gap-1.5 max-sm:size-11 max-sm:p-0"
          onClick={() => b.open('')}
        >
          <Plus size={18} aria-hidden />
          <span className="max-sm:sr-only">공고 등록</span>
        </Button>
      </div>
    </header>
  );
}

function Status({ board: b }: { board: Board }) {
  if (b.query.isError)
    return (
      <div
        className="flex flex-wrap items-center gap-2 border-y border-surface-200 py-6 text-sm text-rose-800"
        role="alert"
      >
        {documentErrorMessage(b.query.error)}
        <Button size="sm" variant="ghost" onClick={() => void b.query.refetch()}>
          다시 시도
        </Button>
      </div>
    );
  if (b.query.isPending)
    return (
      <div role="status" className="space-y-3">
        <span className="sr-only">공고 확인 중</span>
        {[1, 2, 3].map(k => (
          <div key={k} className="h-20 animate-pulse rounded-md bg-surface-100" />
        ))}
      </div>
    );
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-4 border-y border-surface-200 py-12 text-sm text-surface-600"
    >
      <BriefcaseBusiness aria-hidden size={28} />
      {!b.rows.length ? '등록된 공고가 없습니다.' : '조건에 맞는 공고가 없습니다.'}
      {b.rows.length > 0 && (
        <Button size="sm" variant="ghost" onClick={() => b.change(defaults)}>
          전체 보기
        </Button>
      )}
    </div>
  );
}

function Workspace() {
  const top = useRef<HTMLHeadingElement>(null);
  const [now, setNow] = useState(() => koreanTime());
  const b = useBoard(now);
  useEffect(() => {
    const refresh = () => setNow(koreanTime());
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  function move(index: number) {
    b.setPage(index);
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: 'start' });
  }
  const start = b.current * pageSize;
  return (
    <div
      className="mx-auto w-full min-w-0 max-w-7xl space-y-3 px-4 py-3 sm:space-y-4 sm:p-7 xl:p-9"
      data-testid="admin-jobs-page"
    >
      <Heading board={b} />
      <JobViews rows={b.rows} value={b.value} change={b.change} />
      <JobDeadlineBar rows={b.rows} value={b.value} change={b.change} />
      <JobFilters rows={b.rows} value={b.value} change={b.change} />
      <div className="flex flex-wrap items-center justify-between gap-1">
        <h2 ref={top} tabIndex={-1} className="text-base font-bold text-surface-900">
          {views[b.value.view]}{' '}
          <span aria-live="polite" className="ml-1 text-sm text-surface-600">
            {b.selected.length}건
          </span>
        </h2>
        <ResetFilters value={b.value} change={b.change} />
        {b.notice && (
          <span
            role="status"
            className="w-full text-sm font-semibold text-teal-800 [overflow-wrap:anywhere]"
          >
            {b.notice}
          </span>
        )}
      </div>
      {b.query.isError || !b.selected.length ? (
        <Status board={b} />
      ) : (
        <>
          <JobList rows={b.selected.slice(start, start + pageSize)} open={b.open} />
          <JobPager page={b.current} total={b.selected.length} move={move} />
        </>
      )}
      {b.pane !== null && (
        <JobDialog
          key={b.pane}
          id={b.pane}
          owner={b.owner}
          close={() => b.open(null)}
          saved={b.saved}
        />
      )}
    </div>
  );
}

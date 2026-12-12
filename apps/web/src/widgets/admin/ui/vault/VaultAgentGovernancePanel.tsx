'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { fetchVaultAgentRuns, agentSourceLink, type VaultAgentRun } from '@/features/chat';
import { Pagination } from '@/shared/ui/Pagination';

export function VaultAgentGovernancePanel({ date }: { date: string }) {
  const [page, setPage] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ['admin', 'vault', 'agent', 'runs', page, date],
    queryFn: ({ signal }) => fetchVaultAgentRuns(page, 8, { date, signal }),
    retry: 1,
  });
  const changeDate = (value: string) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('date', value);
    else url.searchParams.delete('date');
    window.history.pushState(null, '', url);
  };
  const runs = data?.content ?? [];

  return (
    <section
      ref={panel}
      aria-label="Agent 실행 기록"
      className="scroll-mt-24 overflow-hidden rounded-lg border border-surface-200 bg-white [overflow-wrap:anywhere]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-200 p-4">
        <div>
          <h2 className="text-lg font-bold text-surface-950">최근 질문과 답변</h2>
          <p className="mt-1 text-sm text-surface-600" role="status">
            {data
              ? (date ? '선택한 날짜 ' : '전체 ') +
                data.totalElements.toLocaleString('ko-KR') +
                '건'
              : isError
                ? '조회 실패'
                : '조회 중'}
          </p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-3 text-sm">
          <label className="flex min-w-0 flex-wrap items-center gap-2">
            실행일 (한국 시간)
            <input
              type="date"
              className="min-h-11 min-w-0 max-w-full rounded-md border border-surface-300 bg-white px-2"
              value={date}
              onChange={event => changeDate(event.target.value)}
            />
          </label>
          {date && (
            <button
              type="button"
              className="min-h-11 text-sky-800 underline underline-offset-4"
              onClick={() => changeDate('')}
            >
              전체 기간
            </button>
          )}
        </div>
      </div>
      <div className="divide-y divide-surface-200">
        {isLoading && (
          <div className="space-y-3 p-5">
            {[...Array(3)].map((_, index) => (
              <div
                key={index}
                className="h-20 rounded-md bg-surface-100 motion-safe:animate-pulse"
              />
            ))}
          </div>
        )}

        {isError && (
          <div role="alert" className="p-5 text-sm">
            기록을 불러오지 못했어요.{' '}
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="min-h-11 underline disabled:opacity-50"
            >
              다시 불러오기
            </button>
          </div>
        )}
        {!isLoading && !isError && runs.length === 0 && (
          <div className="p-8 text-center text-sm font-bold text-surface-500">
            {date ? '선택한 날짜에 실행 기록이 없습니다.' : '아직 Agent 사용 기록이 없습니다.'}
          </div>
        )}

        {runs.map(run => (
          <Run key={run.id} run={run} />
        ))}
      </div>
      {(data?.totalPages ?? 0) > 1 && (
        <div className="py-4">
          <Pagination
            page={page}
            totalPages={data?.totalPages ?? 0}
            maxVisible={3}
            onPageChange={next => {
              setPage(next);
              panel.current?.scrollIntoView({ block: 'start' });
            }}
          />
        </div>
      )}
    </section>
  );
}

function Run({ run }: { run: VaultAgentRun }) {
  const hasExcerpts = run.sources.some(source => source.excerpt);
  return (
    <article className="grid min-w-0 gap-3 px-4 py-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] xl:gap-8">
      <div className="min-w-0 space-y-2">
        <time dateTime={run.createdAt} className="text-sm text-surface-600">
          {formatDate(run.createdAt)}
        </time>
        <h3 className="font-semibold text-surface-950">{run.question || '질문 기록 없음'}</h3>
        {run.answerPreview && (
          <details>
            <summary className="cursor-pointer py-2 text-sm font-medium text-surface-700 active:text-sky-800 focus-visible:text-sky-900">
              답변 미리보기
            </summary>
            <p className="whitespace-pre-wrap text-sm leading-6 text-surface-700">
              {run.answerPreview}
            </p>
          </details>
        )}
      </div>
      <div className="min-w-0 text-sm">
        <p className="text-surface-600">
          {run.sources.length ? '출처 ' + run.sourceCount + '개' : '출처 기록 없음'}
        </p>
        <ol className="list-decimal pl-5 marker:text-surface-500">
          {run.sources.map((source, i) => (
            <li key={i}>
              <Link
                href={agentSourceLink(source, false)}
                rel="noreferrer"
                prefetch={false}
                className="inline-block max-w-full py-2 text-sky-800 underline underline-offset-4 hover:text-sky-950"
              >
                {source.title || source.slug || '출처 보기'}
              </Link>
            </li>
          ))}
        </ol>
        {hasExcerpts && (
          <details>
            <summary className="cursor-pointer py-2 font-medium text-surface-700">
              근거 발췌문
            </summary>
            {run.sources.map(
              (source, i) =>
                source.excerpt && (
                  <blockquote
                    key={i}
                    className="mb-3 border-l-2 border-surface-200 pl-3 leading-6 text-surface-700"
                  >
                    {i + 1}. {source.excerpt}
                  </blockquote>
                )
            )}
          </details>
        )}
      </div>
    </article>
  );
}

function formatDate(value?: string) {
  if (!value || Number.isNaN(Date.parse(value))) {
    return '기록 시간 없음';
  }
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

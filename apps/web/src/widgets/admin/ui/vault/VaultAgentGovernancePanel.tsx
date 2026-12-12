'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { fetchVaultAgentRuns, agentSourceLink } from '@/features/chat';
import { Pagination } from '@/shared/ui/Pagination';

export function VaultAgentGovernancePanel() {
  const [page, setPage] = useState(0);
  const panel = useRef<HTMLElement>(null);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin', 'vault', 'agent', 'runs', page],
    queryFn: () => fetchVaultAgentRuns(page, 8),
    retry: 1,
  });
  const runs = data?.content ?? [];

  return (
    <section
      ref={panel}
      aria-label="Agent 실행 기록"
      className="scroll-mt-24 overflow-hidden rounded-lg border border-surface-200 bg-white [overflow-wrap:anywhere]"
    >
      <div className="flex flex-col gap-3 border-b border-surface-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-surface-950">최근 질문과 답변</h2>
          <p className="mt-1 text-sm font-medium text-surface-500">
            답변 미리보기와 참고한 글을 확인할 수 있습니다.
          </p>
        </div>
        <div className="rounded-2xl bg-cyan-50 px-4 py-3 text-sm font-black text-cyan-700">
          {data ? '전체 ' + data.totalElements + '건' : isError ? '조회 실패' : '조회 중'}
        </div>
      </div>

      <div className="divide-y divide-surface-100">
        {isLoading && (
          <div className="space-y-3 p-5">
            {[...Array(3)].map((_, index) => (
              <div key={index} className="h-20 rounded-2xl bg-surface-100 animate-pulse" />
            ))}
          </div>
        )}

        {isError && (
          <div role="alert" className="p-5 text-sm">
            기록을 불러오지 못했어요.{' '}
            <button type="button" onClick={() => void refetch()} className="min-h-11 underline">
              다시 불러오기
            </button>
          </div>
        )}
        {!isLoading && !isError && runs.length === 0 && (
          <div className="p-8 text-center text-sm font-bold text-surface-500">
            아직 Agent 사용 기록이 없습니다.
          </div>
        )}

        {runs.map(run => (
          <article
            key={run.id}
            className="grid min-w-0 gap-4 p-5 xl:grid-cols-[minmax(0,1fr)_320px]"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-black text-surface-600">
                  {formatDate(run.createdAt)}
                </span>
                <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-black text-cyan-700">
                  출처 {run.sourceCount}개
                </span>
              </div>
              <h3 className="mt-3 text-lg font-black text-surface-950">
                {run.question || '질문 기록 없음'}
              </h3>
              {run.answerPreview && (
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-surface-600">
                  {run.answerPreview}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                {run.sources.map(source => (
                  <Link
                    key={`${run.id}-${source.id}-${source.slug}`}
                    href={agentSourceLink(source, false)}
                    rel="noreferrer"
                    className="rounded-full border border-surface-200 bg-surface-50 px-3 py-2 text-xs font-black text-surface-600 transition hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    {(source.type ? `${source.type} · ` : '') + (source.title || source.slug)}
                  </Link>
                ))}
                {run.sources.length === 0 && (
                  <span className="text-xs font-bold text-surface-600">출처 기록 없음</span>
                )}
              </div>
            </div>
          </article>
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

function formatDate(value?: string) {
  if (!value || Number.isNaN(Date.parse(value))) {
    return '기록 시간 없음';
  }
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

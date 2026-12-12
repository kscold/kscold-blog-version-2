'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RefreshCw } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/shared/api/api-client';

interface UsageDay {
  date: string;
  questions: number;
  memberQuestions: number;
  answers: number;
  citedAnswers: number;
  tokens?: number | null;
}

interface Usage {
  sessions: number;
  inputTokens: number;
  outputTokens: number;
  answerCalls: number;
  suggestionCalls: number;
  daily: UsageDay[];
}

const updatedTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul',
  month: 'numeric',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});
const format = new Intl.NumberFormat('ko-KR').format;

export function AgentUsage() {
  const [days, setDays] = useState(7);
  const { data, isLoading, isFetching, isError, isPaused, dataUpdatedAt, refetch } = useQuery({
    queryKey: ['admin', 'vault', 'usage', days],
    queryFn: ({ signal }) =>
      apiClient.get<Usage>('/admin/vault/agent/usage?days=' + days, { signal }),
    refetchInterval: 60000,
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
    retry: 1,
  });

  return (
    <section aria-label="AI Agent 사용량" className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-surface-900">AI Agent 사용량</h2>
          <p className="text-sm text-surface-600">
            {dataUpdatedAt > 0 && (
              <time dateTime={new Date(dataUpdatedAt).toISOString()}>
                {updatedTime.format(dataUpdatedAt)} 갱신{' '}
              </time>
            )}
            (한국 시간)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1">
          <div
            role="group"
            aria-label="집계 기간"
            className="inline-flex gap-1 rounded-lg bg-surface-100 p-1"
          >
            {[1, 7, 30].map(period => (
              <button
                key={period}
                type="button"
                aria-pressed={period === days}
                className="min-h-11 rounded-md px-3 text-sm font-semibold text-surface-700 aria-pressed:bg-white aria-pressed:text-surface-950 aria-pressed:shadow-sm"
                onClick={() => setDays(period)}
              >
                {period === 1 ? '오늘' : period + '일'}
              </button>
            ))}
          </div>
          <button
            type="button"
            title="사용량 새로고침"
            aria-label="사용량 새로고침"
            disabled={isFetching || isPaused}
            className="grid size-11 place-items-center rounded-md text-surface-700 hover:bg-surface-100 disabled:opacity-50"
            onClick={() => void refetch()}
          >
            <RefreshCw
              size={17}
              aria-hidden="true"
              className={isFetching ? 'motion-safe:animate-spin' : ''}
            />
          </button>
        </div>
      </div>
      {(isPaused || (isError && data)) && (
        <p role="status" className="text-sm font-medium text-amber-900">
          {isPaused ? '연결을 기다리고 있습니다.' : '사용량을 갱신하지 못했습니다.'}
          {data && ' 마지막으로 확인한 집계입니다.'}
        </p>
      )}
      {isLoading ? (
        <p role="status">사용량을 불러오는 중입니다.</p>
      ) : data?.daily?.length ? (
        <UsageSummary data={data} />
      ) : (
        !isPaused && (
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p>사용량을 불러오지 못했습니다.</p>
            <button
              type="button"
              disabled={isFetching}
              onClick={() => void refetch()}
              className="min-h-11 font-semibold underline disabled:opacity-60"
            >
              다시 불러오기
            </button>
          </div>
        )
      )}
      <Link
        href="/admin/vault?tab=agent"
        className="inline-flex min-h-11 items-center text-sm font-semibold text-sky-800 underline underline-offset-4"
      >
        최근 질문과 답변 보기
      </Link>
    </section>
  );
}

function UsageSummary({ data }: { data: Usage }) {
  const { daily, sessions, inputTokens, outputTokens, answerCalls, suggestionCalls } = data;
  const total = (key: Exclude<keyof UsageDay, 'date' | 'tokens'>) =>
    daily.reduce((sum, day) => sum + day[key], 0);
  const questions = total('questions');
  const members = total('memberQuestions');
  const calls = answerCalls + suggestionCalls;
  return (
    <div className="grid gap-4 border-y border-surface-200 py-5 text-sm tabular-nums xl:grid-cols-2 xl:items-start">
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4 xl:grid-cols-2">
        {Object.entries({
          질문: questions,
          대화: sessions,
          답변: total('answers'),
          '출처 포함 답변': total('citedAnswers'),
        }).map(([label, count]) => (
          <div key={label}>
            <dt className="text-surface-600">{label}</dt>
            <dd className="mt-1 text-2xl font-bold">{format(count)}</dd>
          </div>
        ))}
      </dl>
      <p className="text-surface-700">
        비로그인 질문 {format(questions - members)}건, 로그인 질문 {format(members)}건
      </p>
      {daily.length > 1 && (
        <details
          className="xl:col-start-2 xl:row-start-1 xl:row-span-3 xl:border-l xl:border-surface-200 xl:pl-6"
          open={daily.length <= 7}
        >
          <summary className="cursor-pointer py-2 font-semibold">날짜별 질문과 답변</summary>
          <DailyTable daily={daily} />
        </details>
      )}
      <div className="space-y-1 text-surface-700">
        <p className="font-semibold">
          모델 토큰 {calls ? format(inputTokens + outputTokens) + '개' : '집계 기록 없음'}
        </p>
        {calls > 0 && (
          <p>
            입력 {format(inputTokens)}개, 출력 {format(outputTokens)}개
          </p>
        )}
        <p className="text-xs leading-5 text-surface-600">
          2026.12.12부터 측정한 답변 {format(answerCalls)}
          회와 추천 질문 {format(suggestionCalls)}회 기준
        </p>
      </div>
    </div>
  );
}

function DailyTable({ daily }: { daily: UsageDay[] }) {
  const peak = Math.max(1, ...daily.map(day => day.questions));
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-right text-xs sm:text-sm">
        <caption className="sr-only">한국 시간 기준 날짜별 질문, 답변, 토큰 수</caption>
        <thead>
          <tr className="text-surface-600">
            <th className="text-left">날짜</th>
            <th>질문</th>
            <th>답변</th>
            <th>토큰</th>
          </tr>
        </thead>
        <tbody>
          {daily
            .slice()
            .reverse()
            .map(day => (
              <tr key={day.date}>
                <th scope="row" className="w-16 py-1 text-left font-medium">
                  <Link
                    href={'/admin/vault?tab=agent&date=' + day.date}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center text-sky-800 underline underline-offset-4 focus-visible:-outline-offset-2 active:text-sky-950"
                    aria-label={day.date + ' 실행 기록'}
                  >
                    <time dateTime={day.date}>{day.date.slice(5)}</time>
                  </Link>
                </th>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 overflow-hidden rounded-sm bg-surface-100">
                      <div
                        className="h-2 bg-sky-600"
                        style={{ width: (day.questions / peak) * 100 + '%' }}
                      />
                    </div>
                    <span className="min-w-10">{format(day.questions)}</span>
                  </div>
                </td>
                <td className="px-2">{format(day.answers)}</td>
                <td>
                  {day.tokens == null ? (
                    <span aria-label="측정 기록 없음">-</span>
                  ) : (
                    format(day.tokens)
                  )}
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}

'use client';

import { useShortLinkAnalytics, type ShortLink } from '@/features/short-link';
import { BreakdownCard } from './BreakdownCard';
import { DailyClicksChart } from './DailyClicksChart';
import { HourlyChart } from './HourlyChart';

const PERIODS = [7, 30, 90, 365];

const DEVICE_LABEL: Record<string, string> = {
  mobile: '휴대폰',
  tablet: '태블릿',
  desktop: '컴퓨터',
};
const LANGUAGE_LABEL: Record<string, string> = {
  ko: '한국어',
  en: '영어',
  ja: '일본어',
  zh: '중국어',
};

interface ShortLinkAnalyticsPanelProps {
  links: ShortLink[];
  days: number;
  code: string;
  onChangeDays: (days: number) => void;
  onChangeCode: (code: string) => void;
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-surface-200 p-4">
      <p className="text-xs text-surface-500">{label}</p>
      <p className="mt-1 text-2xl font-black tabular-nums text-surface-900">{value}</p>
      {hint && <p className="mt-1 truncate text-xs text-surface-400">{hint}</p>}
    </div>
  );
}

/** 기간·주소를 골라 클릭 흐름과 출처·기기 분포를 본다. */
export function ShortLinkAnalyticsPanel({
  links,
  days,
  code,
  onChangeDays,
  onChangeCode,
}: ShortLinkAnalyticsPanelProps) {
  const analytics = useShortLinkAnalytics({ days, code: code || undefined });
  const data = analytics.data;
  const total = data?.totalClicks ?? 0;
  const topSource = data?.bySource[0];
  const selected = links.find(link => link.code === code);

  return (
    <section className="rounded-3xl border border-surface-200 bg-white p-6 sm:p-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black text-surface-900">클릭 분석</h2>
          <p className="mt-1 text-sm text-surface-500">
            {selected ? `/go/${selected.code} · ${selected.label}` : '모든 짧은 주소 합계'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={code}
            onChange={event => onChangeCode(event.target.value)}
            className="rounded-lg border border-surface-200 bg-white px-3 py-2 text-sm"
          >
            <option value="">전체 주소</option>
            {links.map(link => (
              <option key={link.code} value={link.code}>
                /go/{link.code}
              </option>
            ))}
          </select>
          <div className="flex rounded-lg border border-surface-200 p-0.5">
            {PERIODS.map(period => (
              <button
                key={period}
                type="button"
                onClick={() => onChangeDays(period)}
                className={`rounded-md px-3 py-1.5 text-sm ${
                  days === period ? 'bg-surface-900 font-bold text-white' : 'text-surface-500'
                }`}
              >
                {period === 365 ? '1년' : `${period}일`}
              </button>
            ))}
          </div>
        </div>
      </header>

      {analytics.isError && (
        <p className="mt-6 text-sm text-red-600">분석을 불러오지 못했습니다.</p>
      )}

      <div
        className={`mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4 ${analytics.isFetching ? 'opacity-60' : ''}`}
      >
        <Metric label="클릭" value={total.toLocaleString('ko-KR')} />
        <Metric
          label="순방문 (하루 단위 합)"
          value={(data?.uniqueVisitors ?? 0).toLocaleString('ko-KR')}
        />
        <Metric label="하루 평균 클릭" value={(total / days).toFixed(1)} />
        <Metric
          label="가장 많이 데려온 출처"
          value={topSource ? topSource.key : '-'}
          hint={
            topSource
              ? `${topSource.clicks}회 · ${Math.round((topSource.clicks / Math.max(1, total)) * 100)}%`
              : undefined
          }
        />
      </div>

      <div className="mt-6 rounded-2xl border border-surface-200 p-4">
        <h3 className="mb-3 text-sm font-bold text-surface-900">일별 클릭</h3>
        <DailyClicksChart points={data?.daily ?? []} />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <BreakdownCard title="출처" buckets={data?.bySource ?? []} total={total} />
        {!code && (
          <BreakdownCard
            title="주소"
            buckets={data?.byCode ?? []}
            total={total}
            formatKey={key => `/go/${key}`}
            onSelect={onChangeCode}
          />
        )}
        <BreakdownCard title="유입 사이트" buckets={data?.byReferrer ?? []} total={total} />
        <BreakdownCard
          title="기기"
          buckets={data?.byDevice ?? []}
          total={total}
          formatKey={key => DEVICE_LABEL[key] ?? key}
        />
        <BreakdownCard title="운영체제" buckets={data?.byOs ?? []} total={total} />
        <BreakdownCard title="브라우저 · 앱" buckets={data?.byBrowser ?? []} total={total} />
        <BreakdownCard
          title="언어"
          buckets={data?.byLanguage ?? []}
          total={total}
          formatKey={key => LANGUAGE_LABEL[key] ?? key}
        />
        <HourlyChart buckets={data?.byHour ?? []} />
      </div>
    </section>
  );
}

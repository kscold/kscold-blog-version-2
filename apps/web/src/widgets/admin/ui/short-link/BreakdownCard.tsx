import type { ShortLinkBucket } from '@/features/short-link';

interface BreakdownCardProps {
  title: string;
  buckets: ShortLinkBucket[];
  total: number;
  formatKey?: (key: string) => string;
  onSelect?: (key: string) => void;
}

/** 항목별 클릭을 비율 막대로 보여 준다. onSelect가 있으면 항목을 눌러 그 주소만 걸러 본다. */
export function BreakdownCard({ title, buckets, total, formatKey, onSelect }: BreakdownCardProps) {
  return (
    <section className="rounded-2xl border border-surface-200 p-4">
      <h3 className="text-sm font-bold text-surface-900">{title}</h3>
      {buckets.length === 0 ? (
        <p className="mt-3 text-xs text-surface-400">아직 기록이 없습니다</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {buckets.map(bucket => {
            const percent = total > 0 ? Math.round((bucket.clicks / total) * 100) : 0;
            const label = formatKey ? formatKey(bucket.key) : bucket.key;
            const content = (
              <>
                <span className="flex w-full items-center gap-2">
                  <span className="min-w-0 truncate">{label}</span>
                  <span className="ml-auto shrink-0 tabular-nums text-surface-500">
                    {bucket.clicks} · {percent}%
                  </span>
                </span>
                {/* 비율 막대는 글자 아래 얇은 줄로 따로 그려 글자와 겹치지 않게 한다. */}
                <span className="mt-1 block h-1 w-full overflow-hidden rounded-full bg-surface-100">
                  <span
                    className="block h-full rounded-full bg-primary-400"
                    style={{ width: `${percent}%` }}
                  />
                </span>
              </>
            );
            return (
              <li key={bucket.key}>
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(bucket.key)}
                    className="block w-full rounded-md px-2 py-1 text-left text-sm text-surface-700 hover:text-surface-900"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="rounded-md px-2 py-1 text-sm text-surface-700">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

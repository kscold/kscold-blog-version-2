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
                <span
                  className="absolute inset-y-0 left-0 rounded-md bg-primary-50"
                  style={{ width: `${percent}%` }}
                />
                <span className="relative truncate">{label}</span>
                <span className="relative ml-auto shrink-0 tabular-nums text-surface-500">
                  {bucket.clicks} · {percent}%
                </span>
              </>
            );
            return (
              <li key={bucket.key}>
                {onSelect ? (
                  <button
                    type="button"
                    onClick={() => onSelect(bucket.key)}
                    className="relative flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-sm text-surface-700 hover:text-surface-900"
                  >
                    {content}
                  </button>
                ) : (
                  <div className="relative flex items-center gap-2 rounded-md px-2 py-1 text-sm text-surface-700">
                    {content}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

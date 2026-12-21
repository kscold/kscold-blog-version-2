import type { ShortLinkBucket } from '@/features/short-link';

/** 한국 시간 0~23시 클릭 분포. 영상·글을 올릴 시간을 고를 때 본다. */
export function HourlyChart({ buckets }: { buckets: ShortLinkBucket[] }) {
  const byHour = new Map(buckets.map(bucket => [Number(bucket.key), bucket.clicks]));
  const hours = Array.from({ length: 24 }, (_, hour) => ({ hour, clicks: byHour.get(hour) ?? 0 }));
  const max = Math.max(1, ...hours.map(item => item.clicks));

  return (
    <section className="rounded-2xl border border-surface-200 p-4">
      <h3 className="text-sm font-bold text-surface-900">시간대 (한국 시간)</h3>
      <div className="mt-4 flex h-24 items-end gap-[3px]">
        {hours.map(item => (
          <span
            key={item.hour}
            title={`${item.hour}시 ${item.clicks}회`}
            className="flex-1 rounded-t-sm bg-primary-300"
            style={{ height: `${(item.clicks / max) * 100}%`, minHeight: item.clicks ? 2 : 0 }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[10px] text-surface-400">
        <span>0시</span>
        <span>6시</span>
        <span>12시</span>
        <span>18시</span>
        <span>23시</span>
      </div>
    </section>
  );
}

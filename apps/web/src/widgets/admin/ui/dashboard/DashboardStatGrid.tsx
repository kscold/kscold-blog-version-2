import Link from 'next/link';

export interface DashboardStat {
  name: string;
  value: number | null | undefined;
  link: string;
}

export function DashboardStatGrid({ stats }: { stats: DashboardStat[] }) {
  return (
    <section
      aria-label="콘텐츠 현황"
      className="grid grid-cols-4 gap-y-4 border-y border-surface-200 py-4 sm:grid-cols-4 xl:grid-cols-7"
    >
      {stats.map(stat => (
        <Link
          prefetch={false}
          key={stat.name}
          href={stat.link}
          className="min-w-0 px-1 py-1 transition-colors hover:bg-surface-50"
        >
          <span className="block text-lg font-bold tabular-nums text-surface-900 sm:text-xl wrap-anywhere">
            {stat.value?.toLocaleString('ko-KR') ?? '미확인'}
          </span>
          <span className="mt-1 block text-xs font-medium text-surface-600">{stat.name}</span>
        </Link>
      ))}
    </section>
  );
}

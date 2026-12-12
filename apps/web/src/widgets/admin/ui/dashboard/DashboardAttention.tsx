'use client';

import Link from 'next/link';
import { useDashboardAttention } from '../../api/useDashboardAttention';

/** 들어오자마자 처리할 일을 먼저 보여준다. 남은 일이 없으면 한 줄로 알리고 자리를 차지하지 않는다. */
export function DashboardAttention() {
  const { items, isLoading, unavailable } = useDashboardAttention();
  const total = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <section
      aria-labelledby="dashboard-attention-title"
      className="border-t border-surface-200 pt-4"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 id="dashboard-attention-title" className="text-base font-bold text-surface-900">
          확인이 필요한 일
        </h2>
        {!isLoading && (
          <span className="text-xs font-bold text-surface-600">
            {total === 0 ? (unavailable.length ? '일부 미확인' : '모두 처리됨') : `${total}건`}
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="mt-4 h-[72px] animate-pulse rounded-2xl bg-surface-100" />
      ) : items.length === 0 ? null : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(item => (
            <Link
              key={item.key}
              href={item.href}
              className="flex items-center justify-between gap-4 rounded-md bg-sky-50 px-3 py-2 text-surface-900 transition-colors hover:bg-sky-100"
            >
              <span className="min-w-0">
                <span className="block text-sm font-bold">{item.label}</span>
                <span className="mt-1 block text-xs text-surface-700">{item.hint}</span>
              </span>
              <span className="shrink-0 text-2xl font-black tabular-nums">{item.count}</span>
            </Link>
          ))}
        </div>
      )}
      {!isLoading && unavailable.length > 0 && (
        <p role="status" className="mt-2 text-sm text-amber-800">
          조회하지 못한 항목: {unavailable.join(', ')}
        </p>
      )}
    </section>
  );
}

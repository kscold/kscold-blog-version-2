'use client';

import { useState } from 'react';
import type { ShortLinkDailyPoint } from '@/features/short-link';

const CHART_HEIGHT = 160;

const formatDay = (date: string) => {
  const [, month, day] = date.split('-');
  return `${Number(month)}/${Number(day)}`;
};

/** 일별 클릭(막대)과 순방문(점). 막대에 손가락이나 마우스를 올리면 그날 숫자를 보여 준다. */
export function DailyClicksChart({ points }: { points: ShortLinkDailyPoint[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const maxClicks = Math.max(1, ...points.map(point => point.clicks));
  const active = activeIndex === null ? null : points[activeIndex];
  const labelEvery = Math.max(1, Math.ceil(points.length / 8));

  return (
    <div>
      <div className="mb-3 flex h-5 items-baseline gap-3 text-xs text-surface-500">
        {active ? (
          <>
            <span className="font-bold text-surface-900">{active.date}</span>
            <span>클릭 {active.clicks}</span>
            <span>순방문 {active.uniqueVisitors}</span>
          </>
        ) : (
          <span>막대를 누르면 그날 숫자를 봅니다</span>
        )}
      </div>
      <div
        className="flex items-end gap-[2px]"
        style={{ height: CHART_HEIGHT }}
        onMouseLeave={() => setActiveIndex(null)}
      >
        {points.map((point, index) => (
          <button
            key={point.date}
            type="button"
            aria-label={`${point.date} 클릭 ${point.clicks}`}
            onMouseEnter={() => setActiveIndex(index)}
            onFocus={() => setActiveIndex(index)}
            onClick={() => setActiveIndex(index)}
            className="relative flex h-full flex-1 items-end"
          >
            <span
              className={`w-full rounded-t-sm transition-colors ${
                activeIndex === index ? 'bg-primary-600' : 'bg-primary-300'
              }`}
              style={{
                height: `${(point.clicks / maxClicks) * 100}%`,
                minHeight: point.clicks ? 2 : 0,
              }}
            />
            {point.uniqueVisitors > 0 && (
              <span
                className="absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-surface-900"
                style={{ bottom: `${(point.uniqueVisitors / maxClicks) * 100}%` }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-[2px] text-[10px] text-surface-400">
        {points.map((point, index) => (
          <span key={point.date} className="flex-1 text-center">
            {index % labelEvery === 0 ? formatDay(point.date) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

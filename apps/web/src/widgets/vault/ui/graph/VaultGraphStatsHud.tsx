'use client';

interface VaultGraphStatsHudProps {
  counts: string;
  zoomPct: number;
}

// 그래프 통계 HUD
export function VaultGraphStatsHud({ counts, zoomPct }: VaultGraphStatsHudProps) {
  return (
    <div className="hidden lg:block absolute bottom-3 left-3 z-10 pointer-events-none select-none rounded-full border border-surface-200/60 dark:border-surface-700/60 bg-white/70 dark:bg-surface-900/70 px-3 py-1.5 text-xs tabular-nums text-surface-600 dark:text-surface-300 backdrop-blur-sm">
      {counts} · {zoomPct}%
    </div>
  );
}

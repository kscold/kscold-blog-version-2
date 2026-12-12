import { RefreshCw } from 'lucide-react';

export function VaultGraphError({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex h-full flex-col items-center justify-center gap-3 text-sm text-surface-700 dark:text-surface-200"
    >
      <p>연결 지도를 불러오지 못했어요.</p>
      <button
        type="button"
        onClick={onRetry}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border border-surface-300 px-4 font-semibold hover:bg-surface-100 focus-visible:outline-2 focus-visible:outline-sky-700 dark:hover:bg-surface-800"
      >
        <RefreshCw size={16} aria-hidden /> 다시 불러오기
      </button>
    </div>
  );
}

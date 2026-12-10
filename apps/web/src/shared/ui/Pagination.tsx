'use client';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  maxVisible?: number;
}

export function Pagination({ page, totalPages, onPageChange, maxVisible = 5 }: PaginationProps) {
  if (totalPages <= 1) return null;

  const half = Math.floor(maxVisible / 2);
  let start = Math.max(0, page - half);
  const end = Math.min(totalPages, start + maxVisible);
  if (end - start < maxVisible) {
    start = Math.max(0, end - maxVisible);
  }

  const pages = Array.from({ length: end - start }, (_, i) => start + i);

  return (
    <nav aria-label="페이지 이동" className="flex flex-wrap justify-center items-center gap-1 sm:gap-2">
      <button
        type="button"
        aria-label="이전 페이지"
        onClick={() => onPageChange(Math.max(0, page - 1))}
        disabled={page === 0}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-white border border-surface-200 text-surface-700 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:border-surface-400 transition-all"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {pages.map(p => (
        <button
          key={p}
          type="button"
          aria-label={`${p + 1}페이지로 이동`}
          aria-current={page === p ? 'page' : undefined}
          onClick={() => onPageChange(p)}
          className={`min-h-11 min-w-11 px-2 rounded-lg text-sm font-bold transition-all ${
            page === p
              ? 'bg-surface-900 text-white shadow-xs'
              : 'bg-white border border-surface-200 text-surface-500 hover:border-surface-400 hover:text-surface-900'
          }`}
        >
          {p + 1}
        </button>
      ))}

      <button
        type="button"
        aria-label="다음 페이지"
        onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
        disabled={page >= totalPages - 1}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-white border border-surface-200 text-surface-700 text-sm font-medium disabled:opacity-30 disabled:cursor-not-allowed hover:border-surface-400 transition-all"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </nav>
  );
}

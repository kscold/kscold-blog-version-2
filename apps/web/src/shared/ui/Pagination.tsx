'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { paginationCurrent, paginationLink, paginationNav } from './paginationStyles';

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
    <nav aria-label="페이지 이동" className={paginationNav}>
      <button
        type="button"
        aria-label="이전 페이지"
        onClick={() => onPageChange(Math.max(0, page - 1))}
        disabled={page === 0}
        className={paginationLink}
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>

      {pages.map(p => (
        <button
          key={p}
          type="button"
          aria-label={`${p + 1}페이지로 이동`}
          aria-current={page === p ? 'page' : undefined}
          onClick={() => onPageChange(p)}
          className={page === p ? paginationCurrent : paginationLink}
        >
          <span aria-hidden="true">{p + 1}</span>
        </button>
      ))}

      <button
        type="button"
        aria-label="다음 페이지"
        onClick={() => onPageChange(Math.min(totalPages - 1, page + 1))}
        disabled={page >= totalPages - 1}
        className={paginationLink}
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}

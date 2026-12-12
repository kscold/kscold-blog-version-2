'use client';

import { useLayoutEffect } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { paginationCurrent, paginationLink, paginationNav } from '@/shared/ui/paginationStyles';
import { getArchivePagePath, MAX_ARCHIVE_PAGES } from '../lib/archivePage';

interface ArchivePaginationProps {
  basePath: string;
  page: number;
  totalPages: number;
  ariaLabel: string;
  showSinglePage?: boolean;
}

// 서버 페이지 교체로 컴포넌트가 다시 마운트되어도 클릭한 목적지를 한 번만 처리한다.
let pendingPagePath: string | null = null;

export function ArchivePagination({
  basePath,
  page,
  totalPages,
  ariaLabel,
  showSinglePage = false,
}: ArchivePaginationProps) {
  useLayoutEffect(() => {
    if (pendingPagePath !== getArchivePagePath(basePath, page)) return;
    pendingPagePath = null;
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [basePath, page]);
  if (totalPages < 1 || (totalPages === 1 && !showSinglePage)) return null;
  const lastPage = Math.min(totalPages, MAX_ARCHIVE_PAGES);
  const start = Math.max(1, Math.min(page - 2, lastPage - 4));
  const pages = Array.from({ length: Math.min(5, lastPage) }, (_, index) => start + index);

  return (
    <nav aria-label={ariaLabel} className={paginationNav}>
      {page > 1 && (
        <ArchivePageLink basePath={basePath} number={page - 1} label="이전 페이지" rel="prev" />
      )}
      <ArchivePageRange basePath={basePath} pages={pages} page={page} lastPage={lastPage} />
      {page < lastPage && (
        <ArchivePageLink basePath={basePath} number={page + 1} label="다음 페이지" rel="next" />
      )}
    </nav>
  );
}

function ArchivePageRange({
  basePath,
  pages,
  page,
  lastPage,
}: {
  basePath: string;
  pages: number[];
  page: number;
  lastPage: number;
}) {
  const firstVisiblePage = pages[0] ?? page;
  const lastVisiblePage = pages.at(-1) ?? page;
  // 좁은 화면에서도 맨 앞과 끝은 유지하고, 현재 페이지 주변의 숫자만 줄인다.
  const mobileStart = lastPage <= 5 ? 1 : Math.max(2, Math.min(page - 1, lastPage - 3));
  const mobileEnd = lastPage <= 5 ? lastPage : mobileStart + 2;
  return (
    <>
      {firstVisiblePage > 1 && <ArchivePageNumber basePath={basePath} number={1} page={page} />}
      <ArchivePageGap desktop={firstVisiblePage > 2} mobile={mobileStart > 2} />
      {pages.map(number => (
        <ArchivePageNumber
          key={number}
          basePath={basePath}
          number={number}
          page={page}
          compact={
            number !== 1 && number !== lastPage && (number < mobileStart || number > mobileEnd)
          }
        />
      ))}
      <ArchivePageGap desktop={lastVisiblePage < lastPage - 1} mobile={mobileEnd < lastPage - 1} />
      {lastVisiblePage < lastPage && (
        <ArchivePageNumber basePath={basePath} number={lastPage} page={page} />
      )}
    </>
  );
}

function ArchivePageGap({ desktop, mobile }: { desktop: boolean; mobile: boolean }) {
  if (!desktop && !mobile) return null;
  return (
    <span
      aria-hidden="true"
      className={`text-xs text-surface-500 sm:px-1 ${!desktop ? 'sm:hidden' : !mobile ? 'max-sm:hidden' : ''}`}
    >
      …
    </span>
  );
}

function ArchivePageNumber({
  basePath,
  number,
  page,
  compact,
}: {
  basePath: string;
  number: number;
  page: number;
  compact?: boolean;
}) {
  if (number === page) {
    return (
      <span aria-current="page" className={paginationCurrent}>
        {number}
      </span>
    );
  }
  return <ArchivePageLink basePath={basePath} number={number} compact={compact} />;
}

function ArchivePageLink({
  basePath,
  number,
  label,
  compact,
  rel,
}: {
  basePath: string;
  number: number;
  label?: string;
  compact?: boolean;
  rel?: 'prev' | 'next';
}) {
  return (
    <Link
      href={getArchivePagePath(basePath, number)}
      prefetch={false}
      scroll={false}
      onNavigate={() => {
        pendingPagePath = getArchivePagePath(basePath, number);
        window.scrollTo({ top: 0, behavior: 'instant' });
      }}
      aria-label={label ?? `${number}페이지로 이동`}
      className={`${paginationLink} ${compact ? 'max-sm:hidden' : ''}`}
      rel={rel}
    >
      {rel === 'prev' ? (
        <ChevronLeft size={18} aria-hidden="true" />
      ) : rel === 'next' ? (
        <ChevronRight size={18} aria-hidden="true" />
      ) : (
        <span aria-hidden="true">{number}</span>
      )}
    </Link>
  );
}

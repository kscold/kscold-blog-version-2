'use client';

import { Pagination } from '@/shared/ui/Pagination';
import { usePaginationScroll } from '@/shared/model/usePaginationScroll';
import { CategoryFilter } from './CategoryFilter';
import { ArchivePagination } from './ArchivePagination';
import { BlogPostResults } from './BlogPostResults';
import type { PostSummary, Category } from '@/shared/model/types/blog';

interface BlogPostGridProps {
  posts: PostSummary[];
  totalPages: number;
  page: number;
  isArchive: boolean;
  isLoading: boolean;
  retryFilter?: () => void;
  searchQuery: string;
  selectedCategory: string | null | undefined;
  categories: Category[];
  onPageChange: (page: number) => void;
  onCategoryChange: (categoryId: string | null) => void;
}

export default function BlogPostGrid({
  posts,
  totalPages,
  page,
  isArchive,
  isLoading,
  retryFilter,
  searchQuery,
  selectedCategory,
  categories,
  onPageChange,
  onCategoryChange,
}: BlogPostGridProps) {
  const changePage = usePaginationScroll(page, isLoading);
  return (
    <>
      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={onCategoryChange}
      />

      {retryFilter ? (
        <div className="py-12 text-center">
          <p role="alert">글 목록을 불러오지 못했어요.</p>
          <button type="button" onClick={retryFilter} className="mt-3 min-h-11 rounded-lg border border-surface-300 px-4 text-sm font-semibold">
            다시 시도
          </button>
        </div>
      ) : (
        <BlogPostResults posts={posts} isLoading={isLoading} searchQuery={searchQuery} />
      )}
      {!isLoading &&
        posts.length > 0 &&
        (isArchive ? (
          <ArchivePagination
            basePath="/blog"
            page={page + 1}
            totalPages={totalPages}
            ariaLabel="블로그 페이지"
          />
        ) : (
          <Pagination page={page} totalPages={totalPages} onPageChange={next => changePage(next, onPageChange)} />
        ))}
    </>
  );
}

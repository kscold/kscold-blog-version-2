'use client';

import { useCategories } from '@/entities/category';
import { useBlogArchiveFilter } from '../model/useBlogArchiveFilter';
import type { BlogArchiveProps } from './BlogArchive';
import { CategoryFilter } from './CategoryFilter';
import BlogPostGrid from './BlogPostGrid';
import { BlogSearchForm } from './BlogSearchForm';

export function BlogContainer({
  page,
  initialPosts,
  initialCategories,
  categoriesDegraded,
}: BlogArchiveProps) {
  const filter = useBlogArchiveFilter(initialPosts);
  const { data: categories } = useCategories(categoriesDegraded ? undefined : initialCategories);
  return (
    <>
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 sm:mb-9">
        <CategoryFilter
          categories={categories || []}
          selectedCategory={filter.selectedCategory}
          onCategoryChange={filter.handleCategoryChange}
        />
        <BlogSearchForm
          query={filter.searchQuery}
          onChange={filter.setSearchQuery}
          onSubmit={() => filter.setFilterPage(0)}
        />
      </div>

      <BlogPostGrid
        posts={filter.displayData?.content || []}
        totalPages={filter.displayData?.totalPages || 0}
        page={filter.isFiltered ? filter.filterPage : page - 1}
        isArchive={!filter.isFiltered}
        isLoading={filter.isLoading}
        retryFilter={filter.retryFilter}
        searchQuery={filter.debouncedQuery}
        onPageChange={filter.setFilterPage}
      />
    </>
  );
}

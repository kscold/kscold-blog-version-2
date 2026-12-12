'use client';

import { Skeleton } from '@/shared/ui/Skeleton';
import { Category } from '@/shared/model/types/blog';
import { CategoryTree } from './CategoryTree';

interface SidebarCategoriesProps {
  categories: Category[] | undefined;
}

export function SidebarCategories({ categories }: SidebarCategoriesProps) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-surface-900">카테고리</h2>
      {categories ? (
        <CategoryTree categories={categories} />
      ) : (
        <div className="space-y-3">
          <Skeleton className="h-4 w-4/5 rounded-md" />
          <Skeleton className="h-4 w-3/5 rounded-md" />
          <Skeleton className="h-4 w-2/3 rounded-md" />
        </div>
      )}
    </div>
  );
}

'use client';

import { Category } from '@/shared/model/types/blog';

interface CategoryFilterProps {
  categories: Category[];
  selectedCategory: string | null | undefined;
  onCategoryChange: (categoryId: string | null) => void;
}

export function CategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  if (categories.length === 0) return null;

  return (
    <div className="flex min-w-0 flex-wrap gap-2">
      <button
        aria-pressed={selectedCategory === null}
        onClick={() => onCategoryChange(null)}
        className="gallery-tab inline-flex min-h-11 max-w-full items-center gap-2 wrap-anywhere border px-3 py-2 text-sm sm:px-4"
      >
        전체
      </button>
      {categories
        .filter(cat => cat.depth === 0)
        .map(category => (
          <button
            aria-pressed={selectedCategory === category.id}
            key={category.id}
            onClick={() => onCategoryChange(category.id)}
            className="gallery-tab inline-flex min-h-11 max-w-full items-center gap-2 wrap-anywhere border px-3 py-2 text-sm sm:px-4"
          >
            {category.icon && <span>{category.icon}</span>}
            {category.name}
          </button>
        ))}
    </div>
  );
}

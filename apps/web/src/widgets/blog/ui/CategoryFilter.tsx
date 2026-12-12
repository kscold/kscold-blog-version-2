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
    <div className="mb-7 flex flex-wrap justify-center gap-2 sm:mb-9">
      <button
        aria-pressed={selectedCategory === null}
        onClick={() => onCategoryChange(null)}
        className={`max-w-full min-h-11 wrap-anywhere rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
          selectedCategory === null
            ? 'border-surface-900 bg-surface-900 text-white'
            : 'bg-white text-surface-600 border-surface-200 hover:border-surface-900 hover:text-surface-900'
        }`}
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
            className={`max-w-full min-h-11 wrap-anywhere rounded-full border px-4 py-2 text-sm font-semibold transition-colors flex items-center gap-2 ${
              selectedCategory === category.id
                ? 'border-surface-900 bg-surface-900 text-white'
                : 'bg-white text-surface-600 border-surface-200 hover:border-surface-900 hover:text-surface-900'
            }`}
          >
            {category.icon && <span>{category.icon}</span>}
            {category.name}
          </button>
        ))}
    </div>
  );
}

'use client';

import Link from 'next/link';
import type { Category } from '@/shared/model/types/blog';

export function CategoryTree({ categories }: { categories: Category[] }) {
  const byParent = new Map<string, Category[]>();
  const roots: Category[] = [];
  for (const category of categories) {
    if (category.depth === 0) roots.push(category);
    else if (category.parent) {
      const siblings = byParent.get(category.parent) ?? [];
      siblings.push(category);
      byParent.set(category.parent, siblings);
    }
  }
  return <CategoryList items={roots} byParent={byParent} />;
}

function CategoryList({
  items,
  byParent,
}: {
  items: Category[];
  byParent: Map<string, Category[]>;
}) {
  return (
    <ul className={items[0]?.depth ? 'ml-3 mt-1 space-y-1' : 'space-y-1'}>
      {items.map(category => {
        const children = byParent
          .get(category.id)
          ?.filter(child => child.depth === category.depth + 1);
        return (
          <li key={category.id}>
            <Link
              href={`/blog/${category.slug}`}
              prefetch={false}
              className="group flex min-h-11 min-w-0 items-center gap-2 rounded-lg px-2 text-sm text-surface-700 transition-colors hover:bg-surface-100 hover:text-surface-950 active:bg-surface-200 focus-visible:outline-2 focus-visible:outline-sky-700"
            >
              {category.icon && (
                <span aria-hidden="true" className="shrink-0 text-surface-600">
                  {category.icon}
                </span>
              )}
              <span className="min-w-0 flex-1 wrap-anywhere font-medium">{category.name}</span>
              <span className="shrink-0 text-xs tabular-nums text-surface-600">
                {category.postCount}
              </span>
            </Link>
            {children && children.length > 0 && (
              <CategoryList items={children} byParent={byParent} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

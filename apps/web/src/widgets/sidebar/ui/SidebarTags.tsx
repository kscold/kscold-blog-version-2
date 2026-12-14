'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useMemo } from 'react';
import type { TagUsage } from '@/shared/model/types/blog';
import { Skeleton } from '@/shared/ui/Skeleton';

interface SidebarTagsProps {
  tags: TagUsage[];
  isLoading: boolean;
}

const UNCATEGORIZED = '기타';
const MAX_VISIBLE_TAGS = 12;

export function SidebarTags({ tags, isLoading }: SidebarTagsProps) {
  const pathname = usePathname();
  const groups = useMemo(() => {
    const byCategory = new Map<string, TagUsage[]>();
    tags.slice(0, MAX_VISIBLE_TAGS).forEach(tag => {
      const key = tag.categoryName || UNCATEGORIZED;
      const bucket = byCategory.get(key);
      if (bucket) bucket.push(tag);
      else byCategory.set(key, [tag]);
    });

    return [...byCategory.entries()]
      .map(([name, items]) => ({
        name,
        items,
        weight: items.reduce((sum, tag) => sum + tag.totalCount, 0),
      }))
      .sort((a, b) => {
        if (a.name === UNCATEGORIZED && b.name !== UNCATEGORIZED) return 1;
        if (b.name === UNCATEGORIZED && a.name !== UNCATEGORIZED) return -1;
        return b.weight - a.weight || a.name.localeCompare(b.name, 'ko');
      });
  }, [tags]);

  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-surface-900">인기 태그</h2>

      {isLoading ? (
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-8 w-16 rounded-lg" />
          ))}
        </div>
      ) : groups.length === 0 ? (
        <p className="text-xs text-surface-600">태그가 없습니다</p>
      ) : (
        <div className="space-y-4">
          {groups.map(group => (
            <div key={group.name}>
              {(groups.length > 1 || group.name !== UNCATEGORIZED) && (
                <p className="mb-2 wrap-anywhere text-xs font-semibold text-surface-600">
                  {group.name}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {group.items.map(tag => {
                  const href =
                    tag.slug && tag.postCount > 0
                      ? `/blog/tags/${encodeURIComponent(tag.slug)}`
                      : `/tags/${encodeURIComponent(tag.name)}`;
                  return (
                    <Link
                      key={tag.name}
                      href={href}
                      aria-current={pathname === href ? 'page' : undefined}
                      prefetch={false}
                      className="gallery-tab group inline-flex min-h-9 min-w-0 max-w-full items-center gap-1 border px-2.5 py-1.5 text-xs font-semibold"
                    >
                      <span className="min-w-0 wrap-anywhere">#{tag.name}</span>
                      <span className="shrink-0 font-normal tabular-nums text-surface-600 group-aria-[current=page]:text-surface-200">
                        {tag.totalCount}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

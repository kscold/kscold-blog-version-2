import Link from 'next/link';
import type { TagArchiveData } from '../lib/loadTagArchive';
import { getTagViewPath, type TagArchiveType } from '../lib/tagArchiveView';

export function TagArchiveTabs({ basePath, sort, type, tag, initialPosts }: TagArchiveData) {
  const postCount = initialPosts.totalElements;
  const tabs: { value: TagArchiveType; label: string; count: number }[] = [
    { value: 'all', label: '전체', count: postCount + tag.feedCount },
    { value: 'blog', label: '블로그', count: postCount },
    { value: 'feed', label: '피드', count: tag.feedCount },
  ];
  return (
    <nav aria-label="태그 콘텐츠 구분" className="mb-6 flex flex-wrap gap-2">
      {tabs.map(tab => (
        <Link
          key={tab.value}
          href={getTagViewPath(basePath, { sort, type: tab.value })}
          prefetch={false}
          aria-current={type === tab.value ? 'page' : undefined}
          className="gallery-tab inline-flex min-h-11 items-center gap-2 border px-4 py-2 text-sm"
        >
          {tab.label} <span>{tab.count}</span>
        </Link>
      ))}
    </nav>
  );
}

import Link from 'next/link';

export function FeedHashtags({ tags, detail }: { tags: string[]; detail: boolean }) {
  if (!tags.length) return null;

  return (
    <ul
      aria-label="해시태그"
      className={`flex flex-wrap gap-2 ${detail ? 'px-5 pb-5 sm:px-7 sm:pb-6' : 'px-4 pb-4'}`}
    >
      {tags.map(tag => (
        <li key={tag} className="min-w-0 max-w-full">
          <Link
            href={`/tags/${encodeURIComponent(tag)}`}
            prefetch={false}
            rel="tag"
            className="gallery-tab relative z-20 inline-flex min-h-9 max-w-full items-center rounded-full border border-surface-200 bg-surface-50 px-2.5 py-1.5 font-sans text-sm leading-5 font-medium text-surface-700 hover:border-surface-300 hover:bg-surface-100 hover:text-surface-950 active:bg-surface-200 sm:px-3"
          >
            <span className="min-w-0 wrap-anywhere">
              <span className="text-surface-600">#</span>
              {tag}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

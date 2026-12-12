import { AskAboutPost } from './AskAboutPost';
import Link from 'next/link';
import Image from 'next/image';
import { toAuthorDisplayName } from '@/entities/profile';
import { toPreviewText } from '@/shared/lib/seo/text';

interface PostHeaderProps {
  title: string;
  excerpt?: string;
  coverImage?: string | null;
  category: {
    name: string;
    slug: string;
    icon?: string;
  };
  author: {
    name: string;
  };
  views: number;
  likes: number;
  featured: boolean;
  formattedDate: string;
  restricted?: boolean;
}

function LockIcon() {
  return (
    <svg
      className="h-3.5 w-3.5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

function RestrictedPostBadge() {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full border border-surface-200 bg-white px-3 py-1 text-xs font-black uppercase tracking-[0.16em] text-surface-500 shadow-xs"
      title="제한 글"
      aria-label="제한 글"
    >
      <LockIcon />
      승인 필요
    </span>
  );
}

export function PostHeader({
  title,
  excerpt,
  coverImage,
  category,
  author,
  views,
  likes,
  featured,
  formattedDate,
  restricted = false,
}: PostHeaderProps) {
  const previewExcerpt = toPreviewText(excerpt, '', 220);

  return (
    <>
      {/* 현재 위치 */}
      <nav className="mb-6 flex min-w-0 items-center gap-2 text-xs text-surface-500 sm:mb-8 sm:text-sm [&>a]:shrink-0">
        <Link href="/blog" className="hover:text-surface-900 transition-colors">
          Blog
        </Link>
        <span className="text-surface-300">/</span>
        <Link href={`/blog/${category.slug}`} className="hover:text-surface-900 transition-colors">
          {category.name}
        </Link>
        <span className="text-surface-300">/</span>
        <span className="min-w-0 truncate text-surface-600 sm:max-w-80">{title}</span>
      </nav>

      {/* 포스트 상단 정보 */}
      <header className="mb-8 sm:mb-12">
        {/* 카테고리와 발행일 */}
        <div className="mb-5 flex flex-wrap items-center gap-3 sm:mb-6">
          <Link
            href={`/blog/${category.slug}`}
            className="inline-flex items-center gap-2 px-4 py-1.5 bg-surface-900 text-white rounded-full text-sm font-medium hover:bg-surface-700 transition-colors"
          >
            {category.icon && <span>{category.icon}</span>}
            {category.name}
          </Link>
          <span className="text-sm text-surface-600">{formattedDate}</span>
          {restricted && <RestrictedPostBadge />}
          {featured && (
            <span className="px-3 py-1 bg-amber-50 text-amber-700 rounded-full text-xs font-medium border border-amber-200">
              Featured
            </span>
          )}
        </div>

        {/* 제목 */}
        <h1 className="mb-6 text-3xl font-sans font-black leading-snug tracking-tight text-surface-900 break-keep wrap-anywhere text-pretty sm:text-5xl sm:leading-tight">
          {title}
        </h1>

        {/* 요약 */}
        {previewExcerpt ? (
          <p className="mb-8 text-lg leading-relaxed text-surface-500 wrap-break-word wrap-anywhere">
            {previewExcerpt}
          </p>
        ) : null}

        {!restricted && <AskAboutPost title={title} />}
        {/* 작성 정보 */}
        <div className="flex items-center justify-between pb-8 border-b border-surface-200">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-sm text-surface-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              <Link href="/info" rel="author" className="hover:text-surface-900">
                {toAuthorDisplayName(author)}
              </Link>
            </div>

            <div className="flex items-center gap-2 text-sm text-surface-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                />
              </svg>
              <span>{views}</span>
            </div>

            <div className="flex items-center gap-2 text-sm text-surface-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
              <span>{likes}</span>
            </div>
          </div>
        </div>
      </header>

      {/* 커버 이미지 */}
      {coverImage && (
        <div className="mb-12 rounded-2xl overflow-hidden">
          <Image src={coverImage} alt={title} width={1200} height={630} className="w-full h-auto" />
        </div>
      )}
    </>
  );
}

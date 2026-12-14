'use client';

import Link from 'next/link';
import Image from 'next/image';
import { LockKeyhole } from 'lucide-react';
import { filterVisibleTagInfos } from '@/shared/lib/tags';
import { toPreviewText } from '@/shared/lib/seo/text';
import { formatPublishedDate } from '@/shared/lib/seo/date';
import type { Post, PostSummary } from '@/shared/model/types/blog';

interface PostCardProps {
  post: Post | PostSummary;
  featured?: boolean;
  titleOnly?: boolean;
  headingLevel?: 2 | 3;
}

function RestrictedPostBadge({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <span
        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-100 text-surface-600"
        title="제한 글"
        aria-label="제한 글"
      >
        <LockKeyhole size={14} aria-hidden />
      </span>
    );
  }

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full bg-surface-100 px-2.5 py-1 text-xs font-semibold text-surface-600"
      title="제한 글"
      aria-label="제한 글"
    >
      <LockKeyhole size={13} aria-hidden />
      승인 필요
    </span>
  );
}

export function PostCard({
  post,
  featured = false,
  titleOnly = false,
  headingLevel = 3,
}: PostCardProps) {
  const visibleTags = filterVisibleTagInfos(post.tags);
  const isRestricted = Boolean(post.restricted);
  const previewText = toPreviewText(post.excerpt || post.content, post.title, featured ? 220 : 160);
  const formattedDate = formatPublishedDate(post.publishedAt);
  const Heading = headingLevel === 2 ? 'h2' : 'h3';

  if (titleOnly) {
    return (
      <Link
        href={`/blog/${post.category.slug}/${post.slug}`}
        className="group block border-b border-surface-200 py-5 transition-colors hover:text-surface-600"
      >
        <div className="flex items-center gap-2">
          <Heading className="font-sans font-bold text-xl text-surface-900 group-hover:text-surface-600 transition-colors">
            {post.title}
          </Heading>
          {isRestricted && <RestrictedPostBadge compact />}
        </div>
      </Link>
    );
  }

  return (
    <article
      className={`group relative min-w-0 h-full motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 ${featured ? 'col-span-2 row-span-2' : ''}`}
    >
      <div className="flex h-full flex-col rounded-3xl border border-surface-200 bg-white p-5 shadow-gallery sm:p-6 motion-safe:transition-[box-shadow,border-color] group-hover:border-surface-300 group-hover:shadow-gallery-hover">
        <Link
          href={`/blog/${post.category.slug}/${post.slug}`}
          prefetch={false}
          aria-label={`${post.title} 글 읽기`}
          className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-surface-900"
        />
        {post.coverImage && (
          <div
            className={`relative overflow-hidden mb-4 sm:mb-6 rounded-[16px] ${
              featured ? 'h-48 sm:h-64' : 'h-40 sm:h-48'
            }`}
          >
            <Image
              src={post.coverImage}
              alt={post.title}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
            {post.featured && (
              <div className="absolute top-4 right-4 px-3 py-1.5 text-xs font-bold text-surface-900 rounded-full bg-white shadow-xs">
                Featured
              </div>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mb-3">
          {post.category.icon && (
            <span className="text-sm text-accent-light">{post.category.icon}</span>
          )}
          <span className="text-xs font-semibold text-surface-900">{post.category.name}</span>
          <span className="text-xs text-surface-400">•</span>
          <time className="text-xs text-surface-600 tabular-nums">{formattedDate}</time>
          {isRestricted && <RestrictedPostBadge />}
        </div>

        <Heading
          className={`break-keep wrap-anywhere font-sans font-bold text-surface-900 mb-3 leading-snug ${
            featured ? 'text-3xl' : 'text-xl'
          }`}
        >
          {post.title}
        </Heading>

        <p
          className={`mb-6 text-base leading-7 text-surface-600 break-keep wrap-anywhere ${
            featured ? 'line-clamp-4' : 'line-clamp-3'
          }`}
        >
          {previewText}
        </p>

        {visibleTags.length > 0 && (
          <div className="pointer-events-none relative z-20 flex flex-wrap gap-2 mb-5">
            {visibleTags.slice(0, featured ? 5 : 3).map(tag => (
              <Link
                key={tag.id}
                href={`/blog/tags/${encodeURIComponent(tag.slug)}`}
                prefetch={false}
                className="pointer-events-auto inline-flex max-w-full min-h-11 items-center wrap-anywhere rounded-full bg-surface-100 px-3 text-xs font-semibold text-surface-600 transition-colors hover:bg-surface-200 hover:text-surface-900"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-surface-100">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 text-xs text-surface-600">
              <span>조회</span>
              <span className="font-bold text-surface-600 tabular-nums">{post.views || 0}</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-surface-600">
              <span>좋아요</span>
              <span className="font-bold text-surface-600 tabular-nums">{post.likes || 0}</span>
            </div>
          </div>

          <span
            aria-hidden="true"
            className="text-surface-400 transition-colors group-hover:text-surface-900"
          >
            →
          </span>
        </div>
      </div>
    </article>
  );
}

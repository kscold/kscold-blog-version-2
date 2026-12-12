'use client';

import dynamic from 'next/dynamic';
import { formatPublishedDate } from '@/shared/lib/seo/date';
import { useRestrictedPostAccess } from '../model/useRestrictedPostAccess';
import { Skeleton } from '@/shared/ui/Skeleton';
import type { Post } from '@/shared/model/types/blog';
import { PostCommentSection } from './PostCommentSection';
import { PostHeader } from './PostHeader';
import { RestrictedOverlay } from './RestrictedOverlay';

interface RestrictedPostDetailProps {
  post: Post;
}

const MarkdownContent = dynamic(
  () => import('@/shared/ui/MarkdownContent').then(module => module.MarkdownContent),
  {
    loading: () => (
      <div className="space-y-4">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-5 w-4/5" />
      </div>
    ),
  }
);

export function RestrictedPostDetail({ post }: RestrictedPostDetailProps) {
  const access = useRestrictedPostAccess(post);
  const resolvedPost = access.post;
  const resolvedContent = resolvedPost.content;
  const headerExcerpt = resolvedContent === null ? resolvedPost.excerpt : undefined;
  const formattedDate = formatPublishedDate(resolvedPost.publishedAt);

  return (
    <div className="min-h-screen bg-surface-50">
      <article className="max-w-4xl mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <PostHeader
          title={resolvedPost.title}
          excerpt={headerExcerpt}
          coverImage={resolvedPost.coverImage}
          category={resolvedPost.category}
          author={resolvedPost.author}
          views={resolvedPost.views}
          likes={resolvedPost.likes}
          featured={resolvedPost.featured}
          formattedDate={formattedDate}
          restricted
        />

        {resolvedContent === null ? (
          <RestrictedOverlay key={post.id + ':' + access.viewer} {...access} />
        ) : (
          <>
            <div className="mb-12">
              <MarkdownContent
                content={resolvedContent}
                prioritizeFirstImage
                demotePrimaryHeading
              />
            </div>
            <PostCommentSection tags={resolvedPost.tags} />
          </>
        )}
      </article>
    </div>
  );
}

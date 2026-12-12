'use client';

import { PostCard } from '@/entities/post';
import type { PostSummary } from '@/shared/model/types/blog';
import { AdSenseScript } from '@/shared/ui/AdSenseScript';

interface BlogPostResultsProps {
  posts: PostSummary[];
  isLoading: boolean;
  searchQuery: string;
}

export function BlogPostResults({ posts, isLoading, searchQuery }: BlogPostResultsProps) {
  if (isLoading) return <BlogPostSkeleton />;
  if (posts.length === 0) return <BlogPostEmptyState hasSearch={Boolean(searchQuery)} />;
  return (
    <>
      <AdSenseScript />
      <BlogPostCards posts={posts} />
    </>
  );
}

function BlogPostCards({ posts }: { posts: PostSummary[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8 sm:gap-6 sm:mb-10">
      {posts.map(post => (
        <PostCard key={post.id} post={post} headingLevel={2} />
      ))}
    </div>
  );
}

function BlogPostSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="h-72 bg-white border border-surface-200 rounded-[24px] motion-safe:animate-pulse"
        />
      ))}
    </div>
  );
}

function BlogPostEmptyState({ hasSearch }: { hasSearch: boolean }) {
  return (
    <div className="text-center py-14">
      <h2 className="text-lg font-semibold text-surface-800">
        {hasSearch ? '검색 결과가 없습니다.' : '아직 작성된 포스트가 없습니다.'}
      </h2>
    </div>
  );
}

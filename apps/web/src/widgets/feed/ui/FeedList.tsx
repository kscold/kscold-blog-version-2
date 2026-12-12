'use client';

import { useState } from 'react';
import { useFeeds } from '@/entities/feed';
import { FeedCard } from '@/features/feed';
import { FeedComposer } from './FeedComposer';
import { useAuth } from '@/features/auth';
import { usePaginationScroll } from '@/shared/model/usePaginationScroll';
import { Pagination } from '@/shared/ui/Pagination';
import { AdSenseScript } from '@/shared/ui/AdSenseScript';
import { isIndexableFeed } from '@/shared/lib/seo/indexability';
import type { PageResponse } from '@/shared/model/types/api';
import type { Feed } from '@/shared/model/types/social';

interface FeedListProps {
  initialFeeds?: PageResponse<Feed>;
}

export function FeedList({ initialFeeds }: FeedListProps = {}) {
  const { currentUser } = useAuth();
  const [page, setPage] = useState(0);

  const { data: feedsData, isLoading } = useFeeds({
    page,
    size: 12,
    initialData: page === 0 ? initialFeeds : undefined,
  });

  const feeds = feedsData?.content || [];
  const totalPages = feedsData?.totalPages || 0;
  const changePage = usePaginationScroll(page, isLoading);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <FeedComposer currentUser={currentUser ?? null} />
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-surface-200 bg-white motion-safe:animate-pulse"
          >
            <div className="h-16 border-b border-surface-100 bg-surface-50" />
            <div className="aspect-16/10 bg-surface-100" />
            <div className="space-y-3 p-5">
              <div className="h-4 w-2/3 rounded-sm bg-surface-100" />
              <div className="h-4 w-full rounded-sm bg-surface-100" />
              <div className="h-4 w-3/4 rounded-sm bg-surface-100" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (feeds.length === 0) {
    return (
      <div>
        <FeedComposer currentUser={currentUser ?? null} />
        <div className="text-center py-12">
          <h2 className="text-lg font-semibold text-surface-800">아직 피드가 없습니다</h2>
        </div>
      </div>
    );
  }

  // 목록에 분량 있는 피드가 하나도 없으면 광고를 붙이지 않는다(단문만 나열된 화면 방지).
  const hasAdworthyContent = feeds.some(item => isIndexableFeed(item.content));

  return (
    <>
      {hasAdworthyContent && <AdSenseScript />}
      <FeedComposer currentUser={currentUser ?? null} />

      <div className="space-y-6">
        {feeds.map(feed => (
          <FeedCard key={feed.id} feed={feed} />
        ))}
      </div>
      <div className="mt-8">
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={next => changePage(next, setPage)}
        />
      </div>
    </>
  );
}

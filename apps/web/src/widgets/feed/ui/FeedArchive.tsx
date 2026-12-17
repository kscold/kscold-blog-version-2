import type { PageResponse } from '@/shared/model/types/api';
import type { Feed } from '@/shared/model/types/social';
import { absoluteUrl, fetchPublicApi, toFeedTitle } from '@/shared/lib/seo';
import { splitFeedTags } from '@/shared/lib/feedTags';
import { JsonLd } from '@/shared/ui/JsonLd';
import { FeedList } from './FeedList';

export async function FeedArchive() {
  const params = new URLSearchParams({ page: '0', size: '12' });

  // 새 글이 서버 목록 캐시에 가려지지 않도록 첫 페이지는 요청마다 조회한다.
  const page = await fetchPublicApi<PageResponse<Feed>>(`/feeds?${params.toString()}`, 0);
  const feeds = page?.content.filter(feed => feed.visibility === 'PUBLIC') ?? [];
  const items = feeds.map((feed, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    url: absoluteUrl(`/feed/${feed.id}`),
    name: toFeedTitle(splitFeedTags(feed.content, feed.tags).content, feed.linkPreview?.title),
  }));

  return (
    <>
      {items.length > 0 && (
        <JsonLd
          id="feed-posts"
          data={{
            '@context': 'https://schema.org',
            '@type': 'ItemList',
            '@id': `${absoluteUrl('/feed')}#posts`,
            itemListElement: items,
          }}
        />
      )}
      <FeedList initialFeeds={page ? { ...page, content: feeds } : undefined} />
    </>
  );
}

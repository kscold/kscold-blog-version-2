import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { Feed } from '@/shared/model/types/social';
import type { PageResponse } from '@/shared/model/types/api';
import { FeedDetail } from '@/widgets/feed/detail';
import { PROFILE } from '@/entities/profile';
import { splitFeedTags } from '@/shared/lib/feedTags';
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildPageMetadata,
  extractFirstMarkdownImage,
  fetchPublicApi,
  isIndexableFeed,
  RECENT_DETAIL_PRERENDER_COUNT,
  stripFirstMarkdownHeading,
  stripRichText,
  toFeedTitle,
  toMetaDescription,
  toOgImage,
  toSeoDateTime,
  uniqueKeywords,
} from '@/shared/lib/seo';
import { JsonLd } from '@/shared/ui/JsonLd';

export async function generateStaticParams() {
  const feeds = await fetchPublicApi<PageResponse<Feed>>(
    `/feeds?page=0&size=${RECENT_DETAIL_PRERENDER_COUNT}`
  );

  return (feeds?.content ?? [])
    .filter(feed => feed.visibility === 'PUBLIC')
    .map(feed => ({ id: feed.id }));
}

const getFeed = cache(async (id: string) => {
  const feed = await fetchPublicApi<Feed>(`/feeds/${id}`);
  if (!feed || feed.visibility !== 'PUBLIC') notFound();

  const { content, tags } = splitFeedTags(feed.content, feed.tags);
  const title = toFeedTitle(content, feed.linkPreview?.title, `${feed.author.name}의 피드`);
  const text = stripRichText(stripFirstMarkdownHeading(content));
  const description = toMetaDescription(text, title);
  const image = feed.images[0] || extractFirstMarkdownImage(content) || feed.linkPreview?.image;
  const isOwner = feed.author.username === PROFILE.handle;
  const author = {
    name: isOwner ? PROFILE.name : feed.author.name,
    url: isOwner
      ? absoluteUrl('/info')
      : feed.author.username
        ? absoluteUrl(`/profile/${encodeURIComponent(feed.author.username)}`)
        : undefined,
  };
  return { feed, title, description, text, tags, image, author, isOwner };
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { feed, title, description, tags, image, author } = await getFeed(id);

  return buildPageMetadata({
    title,
    description,
    path: `/feed/${feed.id}`,
    keywords: uniqueKeywords([...tags, author.name, feed.linkPreview?.siteName]),
    articleTags: tags,
    type: 'article',
    image,
    publishedTime: feed.createdAt,
    modifiedTime: feed.updatedAt,
    authors: [author],
    noIndex: !isIndexableFeed(feed.content),
  });
}

export default async function FeedDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { feed, title, description, text, tags, image, author, isOwner } = await getFeed(id);
  const canonicalPath = `/feed/${feed.id}`;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SocialMediaPosting',
        '@id': `${absoluteUrl(canonicalPath)}#posting`,
        url: absoluteUrl(canonicalPath),
        headline: title,
        description,
        text: text || undefined,
        inLanguage: 'ko-KR',
        keywords: tags.length ? tags : undefined,
        isPartOf: { '@id': `${absoluteUrl('/feed')}#collection` },
        datePublished: toSeoDateTime(feed.createdAt),
        dateModified: toSeoDateTime(feed.updatedAt),
        author: {
          '@type': 'Person',
          '@id': isOwner ? `${absoluteUrl('/')}#person` : undefined,
          ...author,
        },
        image: [toOgImage(image)],
        interactionStatistic: [
          {
            '@type': 'InteractionCounter',
            interactionType: 'https://schema.org/ViewAction',
            userInteractionCount: feed.views,
          },
          {
            '@type': 'InteractionCounter',
            interactionType: 'https://schema.org/CommentAction',
            userInteractionCount: feed.commentsCount,
          },
        ],
        mainEntityOfPage: absoluteUrl(canonicalPath),
      },
      buildBreadcrumbJsonLd([
        { name: '홈', path: '/' },
        { name: '피드', path: '/feed' },
        { name: title, path: canonicalPath },
      ]),
    ],
  };

  return (
    <>
      <JsonLd id={`feed-${feed.id}`} data={jsonLd} />
      <FeedDetail initialFeed={feed} />
    </>
  );
}

export const revalidate = 3600;

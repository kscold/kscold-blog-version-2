import type { MetadataRoute } from 'next';
import type { Category, Tag } from '@/shared/model/types/blog';
import { PROFILE, TEAM_PROFILES } from '@/entities/profile';
import { isPostSummary } from '@/widgets/blog/archive';
import {
  SITE_URL,
  fetchAllPublicApiPages,
  fetchPublicApi,
  flattenCategories,
  isIndexableFeedLength,
  isIndexableTag,
  isIndexableVaultNote,
  latestModifiedAt,
  toSitemapDate,
} from '@/shared/lib/seo';

interface FeedSitemapEntry {
  id: string;
  contentLength: number;
  createdAt?: string;
  updatedAt?: string;
}

interface VaultSitemapEntry {
  slug: string;
  contentLength?: number;
  updatedAt?: string;
}

const updateLatestModified = (dates: Map<string, string>, key: string, value: string) => {
  const latest = latestModifiedAt(dates.get(key), value);
  if (latest) dates.set(key, latest);
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [postItems, categoryTree, tags, feeds, vaultNoteIndex] = await Promise.all([
    fetchAllPublicApiPages<unknown>('/posts'),
    fetchPublicApi<Category[]>('/categories'),
    fetchPublicApi<Tag[]>('/tags'),
    fetchPublicApi<FeedSitemapEntry[]>('/feeds/sitemap-index'),
    // 전체 그래프를 만들지 않고 검색 노출 판정과 갱신일에 필요한 필드만 조회한다.
    fetchPublicApi<VaultSitemapEntry[]>('/vault/notes/sitemap-index'),
  ]);

  // 일부 데이터만 빠진 200 응답을 캐시하면 검색엔진에는 대량 URL 삭제로 보인다.
  // 재생성 오류를 그대로 올려 직전 정상 ISR 결과를 유지하고 다음 요청에서 재시도한다.
  if (
    postItems === null ||
    categoryTree === null ||
    tags === null ||
    feeds === null ||
    vaultNoteIndex === null
  ) {
    throw new Error('사이트맵 데이터를 모두 불러오지 못했습니다.');
  }
  if (!postItems.every(isPostSummary)) {
    throw new Error('사이트맵 포스트 응답이 올바르지 않습니다.');
  }

  const posts = postItems;
  const categories = flattenCategories(categoryTree).filter(category => !category.restricted);
  // 제한 글은 상세 메타데이터가 noindex 이므로 사이트맵에서도 제외해 크롤링 신호를 일치시킨다.
  const indexablePosts = posts.filter(post => post.status === 'PUBLISHED' && !post.restricted);
  const indexableFeeds = feeds.filter(feed => isIndexableFeedLength(feed.contentLength));
  const publicPostCountsByTagId = new Map<string, number>();
  indexablePosts.forEach(post => {
    post.tags.forEach(tag => {
      publicPostCountsByTagId.set(tag.id, (publicPostCountsByTagId.get(tag.id) || 0) + 1);
    });
  });
  const indexableTags = tags
    .map(tag => ({ ...tag, publicPostCount: publicPostCountsByTagId.get(tag.id) || 0 }))
    .filter(isIndexableTag);
  const latestPostByCategoryId = new Map<string, string>();
  const latestPostByTagId = new Map<string, string>();
  indexablePosts.forEach(post => {
    const modifiedAt = latestModifiedAt(post.updatedAt, post.publishedAt, post.createdAt);
    if (!modifiedAt) return;

    updateLatestModified(latestPostByCategoryId, post.category.id, modifiedAt);
    post.tags.forEach(tag => updateLatestModified(latestPostByTagId, tag.id, modifiedAt));
  });
  // 본문 길이를 확인할 수 있고 독립 문서로 충분한 노트만 사이트맵에 싣는다.
  const vaultNotes = vaultNoteIndex.filter(
    note => !!note.slug && isIndexableVaultNote(note.contentLength)
  );

  // 홈은 최신 글 목록을 보여 주므로 가장 최근에 바뀐 공개 글 날짜를 쓴다.
  const latestPostModifiedAt = latestModifiedAt(
    ...indexablePosts.map(post =>
      latestModifiedAt(post.updatedAt, post.publishedAt, post.createdAt)
    )
  );

  return [
    {
      url: SITE_URL,
      lastModified: toSitemapDate(latestPostModifiedAt),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/blog`,
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${SITE_URL}/feed`,
      lastModified: toSitemapDate(
        latestModifiedAt(...feeds.map(feed => feed.updatedAt || feed.createdAt))
      ),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/product`,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/vault`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/notes`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/admin-night`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/admin-night/ai-agent-bloom`,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/guestbook`,
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/info`,
      lastModified: PROFILE.updatedAt,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/profile/${PROFILE.handle}`,
      changeFrequency: 'weekly',
      priority: 0.65,
    },
    ...TEAM_PROFILES.map(team => ({
      url: `${SITE_URL}/info/${team.id}`,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    ...categories.map(category => ({
      url: `${SITE_URL}/blog/${category.slug}`,
      lastModified: toSitemapDate(
        latestModifiedAt(
          category.updatedAt,
          category.createdAt,
          latestPostByCategoryId.get(category.id)
        )
      ),
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
    ...indexableTags.map(tag => ({
      url: `${SITE_URL}/blog/tags/${encodeURIComponent(tag.slug)}`,
      lastModified: toSitemapDate(latestModifiedAt(tag.createdAt, latestPostByTagId.get(tag.id))),
      changeFrequency: 'weekly' as const,
      priority: 0.65,
    })),
    ...indexablePosts.map(post => ({
      url: `${SITE_URL}/blog/${post.category.slug}/${post.slug}`,
      lastModified: toSitemapDate(post.updatedAt || post.publishedAt || post.createdAt),
      changeFrequency: 'monthly' as const,
      priority: post.featured ? 0.9 : 0.8,
    })),
    ...indexableFeeds.map(feed => ({
      url: `${SITE_URL}/feed/${feed.id}`,
      lastModified: toSitemapDate(feed.updatedAt || feed.createdAt),
      changeFrequency: 'weekly' as const,
      priority: 0.55,
    })),
    ...vaultNotes.map(note => ({
      url: `${SITE_URL}/vault/${encodeURIComponent(note.slug)}`,
      lastModified: toSitemapDate(note.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];
}

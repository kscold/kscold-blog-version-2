import { createServer } from 'node:http';
import { handlePublicationRequest } from './post-publication-fixture.mjs';
import { likeFeed } from './feed-like-fixture.mjs';
import {
  blogArchiveCategory,
  categoryArchiveCategory,
  getBlogArchivePage,
  getCategoryArchivePage,
  getTagArchivePage,
  tagArchiveTag,
} from './blog-archive-fixtures.mjs';
import {
  emptyProfileFeedPage,
  getProfileFeedPage,
  getPublicProfileFixture,
  invalidProfileFeedPage,
  PROFILE_FEED_SLOW_DELAY_MS,
} from './profile-feed-fixtures.mjs';

const port = Number(process.env.BUILD_API_PORT || 4100);

if (!Number.isInteger(port) || port < 1 || port > 65_535) {
  throw new Error('BUILD_API_PORT는 유효한 포트 번호여야 합니다.');
}

const emptyPage = {
  content: [],
  page: 0,
  size: 100,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
  empty: true,
};

const featuredPost = {
  id: 'ci-post',
  title: 'CI 프런트엔드 검증 글',
  slug: 'ci-frontend-verification',
  content: '운영 API와 분리된 프런트엔드 검증용 콘텐츠입니다.',
  excerpt: '운영 API와 분리된 프런트엔드 검증용 콘텐츠입니다.',
  category: {
    id: 'ci-category',
    name: 'Engineering',
    slug: 'engineering',
  },
  tags: [
    {
      id: 'ci-tag',
      name: 'CI',
      slug: 'ci',
    },
  ],
  author: {
    id: 'ci-author',
    name: '김승찬',
  },
  status: 'PUBLISHED',
  featured: true,
  restricted: false,
  views: 1,
  likes: 0,
  publishedAt: '2026-01-01T00:00:00Z',
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};
const featuredPostSummary = { ...featuredPost, content: null };
const koreanSlugPost = {
  ...featuredPost,
  id: 'ci-korean-post',
  title: 'CI 한글 주소 글',
  slug: '한글-주소-글',
};
// 글 본문의 ```interactive 블록이 데모로 바뀌는지 확인하는 글. 마지막 블록은 없는 데모 이름이다.
const interactiveDemoPost = {
  ...featuredPost,
  id: 'ci-interactive-post',
  title: 'CI 인터랙티브 블록 글',
  slug: 'ci-interactive-demo',
  featured: false,
  content: [
    '## 레플리카셋 선거',
    '',
    '```interactive',
    'replica-set-election',
    '```',
    '',
    '## 샤드 키',
    '',
    '```interactive',
    'shard-key-routing',
    '```',
    '',
    '```interactive',
    'unknown-demo',
    '```',
  ].join('\n'),
};
// 본문 이미지를 눌러 크게 보는 동작을 확인하는 글. 이미지 하나와 두 장짜리 묶음을 함께 둔다.
const imageLightboxPost = {
  ...featuredPost,
  id: 'ci-image-lightbox-post',
  title: 'CI 이미지 크게 보기 글',
  slug: 'ci-image-lightbox',
  featured: false,
  content: [
    '## 그림 한 장',
    '',
    '![CI 확대 그림](/images/teams/pawpong-logo.png)',
    '',
    '## 두 장 묶음',
    '',
    '![CI 묶음 첫째](/images/teams/pawpong-logo.png) ![CI 묶음 둘째](/images/teams/pawpong-logo.png)',
  ].join('\n'),
};
const vaultWikiLinkNote = {
  id: 'ci-vault-note',
  title: 'CI Vault 위키링크 검증',
  slug: 'ci-vault-wikilink',
  content: '[[연결 노트|표시 이름]]과 [[없는 노트]]를 함께 확인합니다.',
  folderId: 'ci-folder',
  author: {
    id: 'ci-author',
    name: '김승찬',
  },
  outgoingLinks: [],
  tags: ['CI'],
  views: 0,
  commentsCount: 0,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
};
const vaultKoreanSlugNote = {
  ...vaultWikiLinkNote,
  id: 'ci-vault-korean-note',
  title: 'CI 한글 주소 노트',
  slug: '한글-주소노트',
  content: '한글 주소로 열리는 노트입니다.',
};
const vaultTitleIndex = [
  { name: '연결 노트', slug: 'linked-note' },
  { name: '무관한 노트', slug: 'unrelated-note' },
  { name: vaultWikiLinkNote.title, slug: vaultWikiLinkNote.slug },
  { name: vaultKoreanSlugNote.title, slug: vaultKoreanSlugNote.slug },
  // 하이픈을 빼면 같아지는 두 노트. 예전 주소가 어느 쪽인지 정할 수 없는 경우를 만든다.
  { name: '쌍둥이 노트 A', slug: 'ci-twin-note' },
  { name: '쌍둥이 노트 B', slug: 'ci-twinnote' },
];
let requestCount = 0;
const requestCountsByPath = new Map();

function getResponseData(requestUrl) {
  const { pathname, searchParams } = requestUrl;
  if (pathname === '/api/health') {
    return { status: 'UP' };
  }
  if (pathname.startsWith('/api/users/profile/')) {
    return getPublicProfileFixture(pathname.slice('/api/users/profile/'.length));
  }
  if (pathname === '/api/users/kscold/feeds') {
    return getProfileFeedPage(Number(searchParams.get('page') ?? 0));
  }
  if (pathname === '/api/users/ci-feed-invalid/feeds') {
    return invalidProfileFeedPage;
  }
  if (
    pathname === '/api/tags' ||
    pathname === '/api/feeds/sitemap-index' ||
    pathname === '/api/vault/notes/sitemap-index'
  ) {
    return [];
  }
  if (pathname === '/api/categories') {
    return [blogArchiveCategory, categoryArchiveCategory];
  }
  if (pathname === '/api/categories/slug/engineering') {
    return blogArchiveCategory;
  }
  if (pathname === '/api/categories/slug/dev-story') {
    return categoryArchiveCategory;
  }
  if (pathname === '/api/tags/index') {
    return [tagArchiveTag];
  }
  if (pathname === '/api/posts/featured') {
    return [featuredPostSummary];
  }
  if (pathname === '/api/posts/slug/ci-frontend-verification/navigation') {
    return {
      previous: { title: 'CI 이전 글', slug: 'ci-older', categorySlug: 'engineering' },
      next: null,
    };
  }
  if (pathname === '/api/posts/slug/ci-older/navigation') {
    return {
      previous: null,
      next: { title: featuredPost.title, slug: featuredPost.slug, categorySlug: 'engineering' },
    };
  }
  if (pathname === '/api/posts/slug/ci-older') {
    return { ...featuredPost, id: 'ci-older', title: 'CI 이전 글', slug: 'ci-older' };
  }
  if (pathname === `/api/posts/slug/${encodeURIComponent(koreanSlugPost.slug)}`) {
    return koreanSlugPost;
  }
  if (pathname === '/api/posts/slug/ci-frontend-verification') {
    return featuredPost;
  }
  if (pathname === `/api/posts/slug/${imageLightboxPost.slug}/navigation`) {
    return { previous: null, next: null };
  }
  if (pathname === `/api/posts/slug/${imageLightboxPost.slug}`) {
    return imageLightboxPost;
  }
  if (pathname === `/api/posts/slug/${interactiveDemoPost.slug}/navigation`) {
    return { previous: null, next: null };
  }
  if (pathname === `/api/posts/slug/${interactiveDemoPost.slug}`) {
    return interactiveDemoPost;
  }
  if (pathname === '/api/posts') {
    return getBlogArchivePage(featuredPostSummary, searchParams);
  }
  if (pathname === `/api/posts/category/${categoryArchiveCategory.id}`) {
    return getCategoryArchivePage(featuredPostSummary, searchParams);
  }
  if (pathname === `/api/posts/tag/${tagArchiveTag.id}`) {
    return getTagArchivePage(featuredPostSummary, searchParams);
  }
  if (pathname === '/api/feeds') {
    if (searchParams.get('tag') === 'Public') {
      const number = Number(searchParams.get('page') || 0);
      const size = Number(searchParams.get('size') || 12);
      const feeds = Array.from({ length: 25 }, (_, index) => ({
        ...likeFeed,
        id: `ci-tag-feed-${index + 1}`,
        content: `# 태그 피드 ${index + 1}\n공개 태그 피드입니다.`,
        tags: ['Public'],
        views: index + 1,
      }));
      if (searchParams.get('sort') === 'popular') feeds.reverse();
      const content = feeds.slice(number * size, (number + 1) * size);
      return {
        content,
        number,
        size,
        totalElements: 25,
        totalPages: Math.ceil(25 / size),
        first: number === 0,
        last: (number + 1) * size >= 25,
        empty: content.length === 0,
      };
    }
    return emptyPage;
  }
  if (pathname === '/api/feeds/ci-like-feed') {
    return likeFeed;
  }
  if (pathname === '/api/feeds/ci-hashtags') {
    return {
      ...likeFeed,
      id: 'ci-hashtags',
      content:
        '# 도구를 직접 만들다\n\n사내에서 가독을 만들었습니다.\n\n#AI #SaaS #가독 #사이드프로젝트',
    };
  }
  if (pathname === '/api/vault/notes/slug/ci-vault-wikilink') {
    return vaultWikiLinkNote;
  }
  if (pathname === `/api/vault/notes/slug/${encodeURIComponent(vaultKoreanSlugNote.slug)}`) {
    return vaultKoreanSlugNote;
  }
  if (pathname === '/api/vault/notes/title-index') {
    return vaultTitleIndex;
  }
  return null;
}

// e2e/support/auth.ts의 createVerifiedAdminAccessToken과 같은 값
const CI_VERIFIED_ADMIN_SIGNATURE = 'ci-verified-admin';

const server = createServer(async (request, response) => {
  const requestUrl = new URL(request.url || '/', `http://127.0.0.1:${port}`);
  setCorsHeaders(request, response);
  if (request.method === 'OPTIONS') {
    response.writeHead(204);
    response.end();
    return;
  }
  if (requestUrl.pathname === '/__request-count') {
    const pathname = requestUrl.searchParams.get('pathname');
    const count = pathname ? (requestCountsByPath.get(pathname) ?? 0) : requestCount;
    response.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    response.end(String(count));
    return;
  }
  if (requestUrl.pathname !== '/api/health') {
    requestCount += 1;
    requestCountsByPath.set(
      requestUrl.pathname,
      (requestCountsByPath.get(requestUrl.pathname) ?? 0) + 1
    );
  }

  if (requestUrl.pathname.startsWith('/api/go/')) {
    const code = requestUrl.pathname.slice('/api/go/'.length);
    const game = 'https://www.roblox.com/games/133324095605874/Sand-Worm-Escape';
    const waxGame = 'https://www.roblox.com/games/91168108165086';
    const links = new Map([
      ['cb-ig', '/coldingblox'],
      ['cb-yt', 'https://kscold.com/coldingblox'],
      ['lp-play', game],
      ['sw-x', game],
      ['sw-ig', 'https://www.roblox.com/games/1333240956058741/Other'],
      ['wax', waxGame],
      ['wax-ig', waxGame],
      ['lp-wax', waxGame],
      ['lp-ig', 'https://www.instagram.com/coldingblox/'],
      ['custom', game],
    ]);
    response.writeHead(302, { Location: links.get(code) ?? '/' });
    response.end();
    return;
  }

  if (requestUrl.pathname === '/api/users/ci-feed-failure/feeds') {
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.writeHead(503);
    response.end(JSON.stringify({ success: false }));
    return;
  }

  if (requestUrl.pathname === '/api/users/ci-feed-slow/feeds') {
    setTimeout(() => {
      if (response.destroyed) return;
      response.setHeader('Content-Type', 'application/json; charset=utf-8');
      response.writeHead(200);
      response.end(JSON.stringify({ success: true, data: emptyProfileFeedPage }));
    }, PROFILE_FEED_SLOW_DELAY_MS);
    return;
  }

  // 서버 화면이 쿠키 토큰으로 관리자인지 묻는 요청. 서명 자리가 이 값인 시험용 토큰만 관리자로 답한다.
  if (requestUrl.pathname === '/api/auth/me') {
    const token = /(?:^|;\s*)auth-token=([^;]+)/.exec(request.headers.cookie ?? '')?.[1] ?? '';
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    if (!token.endsWith(`.${CI_VERIFIED_ADMIN_SIGNATURE}`)) {
      response.writeHead(401);
      response.end(JSON.stringify({ success: false }));
      return;
    }
    response.writeHead(200);
    response.end(JSON.stringify({ success: true, data: { id: 'admin-1', role: 'ADMIN' } }));
    return;
  }

  if (await handlePublicationRequest(request, response, requestUrl)) return;
  const data = getResponseData(requestUrl);

  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (data === null) {
    response.writeHead(404);
    response.end(JSON.stringify({ success: false }));
    return;
  }

  response.writeHead(200);
  response.end(JSON.stringify({ success: true, data }));
});

function setCorsHeaders(request, response) {
  const origin = request.headers.origin;
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Access-Control-Allow-Credentials', 'true');
    response.setHeader('Vary', 'Origin');
  }
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
}

server.listen(port, '127.0.0.1');

function closeServer() {
  server.close(error => {
    if (error) {
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', closeServer);
process.on('SIGTERM', closeServer);

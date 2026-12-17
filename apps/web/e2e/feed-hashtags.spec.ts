import { expect, test } from '@playwright/test';
import { splitFeedTags } from '../src/shared/lib/feedTags';
import { toProfileFeedPage } from '../src/features/profile/lib/profileFeedPage';
import { mockApi, pageOf, success } from './support/api';
import { likeFeed } from './support/feed-like-fixture.mjs';

test('글 끝의 태그만 분리하고 중복과 시스템 태그는 숨긴다', () => {
  const body = '# 제목\n본문 #예시\n\n```sh\n#주석\n```';
  expect(splitFeedTags(`${body}\n\n#AI #SaaS #가독\r\n#AI #사이드프로젝트 #비공개`)).toEqual({
    content: body,
    tags: ['AI', 'SaaS', '가독', '사이드프로젝트'],
  });
  expect(splitFeedTags('기록\n#옛이름', ['통합', '공개', '통합'])).toEqual({
    content: '기록',
    tags: ['통합'],
  });
});

test('코드와 주소, 문장 속의 # 기호는 원문에 둔다', () => {
  for (const content of [
    '# 제목',
    'https://example.org/#목차',
    '문장 안의 #AI',
    '#AI\n뒤의 문장',
    '```sh\n#주석',
    '~~~\n#주석',
    '    #들여쓰기',
    '#가독 '.repeat(31),
    '#' + '가'.repeat(65),
  ]) {
    expect(splitFeedTags(content)).toEqual({ content, tags: [] });
  }
});

test('프로필 요약에서도 해시태그는 본문과 한 번만 분리된다', () => {
  const feed = { ...likeFeed, content: '# 제목\n\n본문\n\n#개발 #Jalapeño #GPT-6' };
  const [card] = toProfileFeedPage(pageOf([feed], 12)).content;
  expect(card.preview).toEqual({ heading: '제목', text: '본문', hasMore: false });
  expect(card.tags).toEqual(['개발', 'Jalapeño', 'GPT-6']);
});

for (const width of [320, 390, 1440]) {
  test(`${width}px 상세에서 태그가 본문과 분리되고 키보드로 이동한다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.goto('/feed/ci-hashtags');
    const article = page.locator('article');
    const tags = article.getByRole('list', { name: '해시태그' }).getByRole('link');
    await expect(tags).toHaveText(['#AI', '#SaaS', '#가독', '#사이드프로젝트']);
    await expect(article.locator('p').filter({ hasText: '#AI' })).toHaveCount(0);
    await expect(tags.nth(2)).toHaveAttribute('href', `/tags/${encodeURIComponent('가독')}`);
    const fit = await tags.evaluateAll(links =>
      links.every(link => {
        const rect = link.getBoundingClientRect();
        return (
          rect.left >= 0 &&
          rect.right <= innerWidth &&
          rect.height >= 32 &&
          parseFloat(getComputedStyle(link).borderRadius) >= rect.height / 2
        );
      })
    );
    expect(fit).toBe(true);
    await tags.first().focus();
    await page.keyboard.press('Tab');
    await expect(tags.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/tags/SaaS');
  });
}

test('같은 철자의 태그 중 선택한 대소문자를 사용하고 긴 제목은 모바일에서 줄을 바꾼다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 760 });
  const selected = 'AgentWorkflow'.repeat(4);
  const tags = [selected.toLowerCase(), selected].map(name => ({
    id: null,
    slug: null,
    name,
    unregistered: true,
    postCount: 0,
    feedCount: 1,
    totalCount: 1,
  }));
  await mockApi(page, 'GET', '**/api/tags/index', success(tags));
  await page.goto(`/tags/${selected}?type=feed`);
  const title = page.getByRole('heading', { level: 1, name: `#${selected}`, exact: true });
  await expect(title).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('상세 검색 정보는 본문과 태그를 구분하고 글의 실제 제목을 쓴다', async ({ page }) => {
  await page.goto('/feed/ci-hashtags');
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    '사내에서 가독을 만들었습니다.'
  );
  await expect(page.locator('meta[property="article:tag"]')).toHaveCount(4);
  const data = JSON.parse(await page.locator('#feed-ci-hashtags').innerText());
  expect(data['@graph'][0]).toMatchObject({
    headline: '도구를 직접 만들다',
    text: '사내에서 가독을 만들었습니다.',
    keywords: ['AI', 'SaaS', '가독', '사이드프로젝트'],
    author: { name: '김승찬' },
  });
  expect(data['@graph'][1].itemListElement.at(-1).name).toBe('도구를 직접 만들다');
});

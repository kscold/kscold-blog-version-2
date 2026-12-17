import { test, expect, type Page } from '@playwright/test';
import { mockApi, mockShellApis, pageOf, success } from './support/api';
import { seedSession } from './support/auth';

const FEED_USER = {
  id: 'feed-card-user',
  email: 'feed-card@example.com',
  username: 'feed-card-user',
  displayName: '피드 카드 사용자',
  role: 'USER' as const,
};

const FEED = {
  id: 'feed-accessible',
  content: '# 접근 가능한 피드\n캐러셀과 독립 링크 동작을 확인합니다.',
  images: ['/apple-touch-icon.png', '/images/teams/pawpong-logo.png'],
  tags: ['접근성'],
  author: {
    id: 'author-1',
    username: 'feed-author',
    name: '피드 작성자',
    avatar: '/apple-touch-icon.png',
  },
  visibility: 'PUBLIC' as const,
  linkPreview: {
    url: 'https://example.com/resource',
    title: '외부 참고 자료',
    description: '피드 카드와 별개로 열려야 하는 링크입니다.',
    siteName: 'Example',
  },
  likesCount: 4,
  commentsCount: 2,
  views: 10,
  isLiked: false,
  createdAt: '2026-09-06T00:00:00',
  updatedAt: '2026-09-06T00:00:00',
};

async function mockFeedCard(page: Page) {
  await mockShellApis(page);
  await seedSession(page, FEED_USER);
  await mockApi(page, 'GET', /\/api\/feeds(?:\?|$)/, success(pageOf([FEED], 12)));
  await mockApi(page, 'POST', '**/api/feeds', success(FEED));
  await mockApi(
    page,
    'PUT',
    '**/api/feeds/feed-accessible/like',
    success({ ...FEED, isLiked: true, likesCount: 5 })
  );
}

async function loadFeedCard(page: Page) {
  await page.goto('/feed');
  await page.locator('[data-testid="feed-composer-content"]').fill('피드 카드 회귀 테스트');
  await page.locator('[data-testid="feed-composer-submit"]').click();
  await expect(page.getByRole('link', { name: '접근 가능한 피드 피드 보기' })).toBeVisible();
}

test.describe('피드 카드 링크와 이미지 접근성', () => {
  test.beforeEach(async ({ page }) => {
    await mockFeedCard(page);
  });

  test('카드와 내부 조작은 서로의 탐색을 가로채지 않는다', async ({ page }) => {
    await loadFeedCard(page);

    const detailLink = page.getByRole('link', { name: '접근 가능한 피드 피드 보기' });
    const carousel = page.getByRole('group', {
      name: '피드 작성자의 접근 가능한 피드 첨부 이미지',
    });
    await expect(detailLink).toHaveAttribute('href', '/feed/feed-accessible');
    await expect(page.locator('a a')).toHaveCount(0);

    await carousel.getByRole('button', { name: '다음 이미지 보기' }).click();
    await expect(page).toHaveURL(/\/feed$/);
    await expect(carousel.getByRole('status')).toHaveText('2 / 2');
    await expect(carousel.getByRole('button', { name: '2번 이미지 보기' })).toHaveAttribute(
      'aria-current',
      'true'
    );
    await expect(carousel.getByRole('img', { name: /첨부 이미지 2$/ })).not.toHaveAttribute(
      'sizes',
      '100vw'
    );

    await page.getByRole('button', { name: '좋아요 4개' }).click();
    await expect(page).toHaveURL(/\/feed$/);

    const preview = page.getByRole('link', { name: /외부 참고 자료/ });
    const popupPromise = page.waitForEvent('popup');
    await preview.click();
    const popup = await popupPromise;
    await expect(page).toHaveURL(/\/feed$/);
    await popup.close();

    await detailLink.focus();
    await expect(detailLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/feed\/feed-accessible$/);
  });

  test('카드 오버레이는 포인터 클릭으로 상세에 이동한다', async ({ page }) => {
    await loadFeedCard(page);

    await page.getByRole('link', { name: '접근 가능한 피드 피드 보기' }).click();
    await expect(page).toHaveURL(/\/feed\/feed-accessible$/);
  });

  test('태그를 누르면 카드 대신 태그 모음이 열린다', async ({ page }) => {
    await loadFeedCard(page);
    const tag = page.getByRole('list', { name: '해시태그' }).getByRole('link');
    await expect(tag).toHaveText('#접근성');
    await tag.click();
    await expect(page).toHaveURL(`/tags/${encodeURIComponent('접근성')}`);
  });

  test('좁은 화면에서도 이미지 번호 버튼은 사진만 바꾸고 사이 여백은 피드를 연다', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await loadFeedCard(page);
    const first = page.getByRole('button', { name: '1번 이미지 보기' });
    const second = page.getByRole('button', { name: '2번 이미지 보기' });
    await second.click();
    await expect(second).toHaveAttribute('aria-current', 'true');
    await expect(page).toHaveURL(/\/feed$/);
    await first.click();
    await expect(first).toHaveAttribute('aria-current', 'true');
    const gap = await first.evaluate(button => {
      const left = button.getBoundingClientRect();
      const right = button.nextElementSibling!.getBoundingClientRect();
      return { x: (left.right + right.left) / 2, y: left.top + left.height / 2 };
    });
    await page.mouse.click(gap.x, gap.y);
    await expect(page).toHaveURL(/\/feed\/feed-accessible$/);
  });

  test('마지막 사진에서도 키보드 초점을 유지하고 방향키로 이전 사진을 연다', async ({ page }) => {
    await loadFeedCard(page);
    const next = page.getByRole('button', { name: '다음 이미지 보기' });
    await next.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: '2번 이미지 보기' })).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    const first = page.getByRole('button', { name: '1번 이미지 보기' });
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('aria-current', 'true');
    await expect(page).toHaveURL(/\/feed$/);
  });

  test('본문과 첨부 링크 뒤에 이름이 표시된 좋아요 버튼이 배치된다', async ({ page }) => {
    await loadFeedCard(page);
    const body = page.getByRole('heading', { name: '접근 가능한 피드' });
    const preview = page.getByRole('link', { name: /외부 참고 자료/ });
    const like = page.getByRole('button', { name: '좋아요 4개' });
    await expect(like).toHaveText('좋아요 4');
    await expect(preview).toBeVisible();
    // 이미지 로딩으로 카드 높이가 바뀌어도 두 요소의 좌표는 같은 프레임에서 비교한다.
    await expect
      .poll(() =>
        body.evaluate(element => {
          const attachment = element
            .closest('article')
            ?.querySelector('a[href="https://example.com/resource"]');
          if (!attachment) return -1;
          return attachment.getBoundingClientRect().top - element.getBoundingClientRect().top;
        })
      )
      .toBeGreaterThan(0);
    await expect
      .poll(() =>
        like.evaluate(element => {
          const attachment = element
            .closest('article')
            ?.querySelector('a[href="https://example.com/resource"]');
          if (!attachment) return -1;
          return element.getBoundingClientRect().top - attachment.getBoundingClientRect().bottom;
        })
      )
      .toBeGreaterThanOrEqual(0);
    expect((await like.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });

  test('작성자 아바타는 고정 크기를 유지하고 필요한 해상도만 제공한다', async ({ page }) => {
    await loadFeedCard(page);

    const avatar = page.locator('article a[href="/profile/feed-author"] img');
    await expect(avatar).toHaveAttribute('width', '36');
    await expect(avatar).toHaveAttribute('height', '36');
    await expect(avatar).not.toHaveAttribute('sizes');
    const candidates = (await avatar.getAttribute('srcset'))?.split(',').map(value => value.trim());
    expect(candidates).toHaveLength(2);
    expect(candidates?.[0]).toMatch(/ 1x$/);
    expect(candidates?.[1]).toMatch(/ 2x$/);
    const box = await avatar.boundingBox();
    expect(box?.width).toBe(36);
    expect(box?.height).toBe(36);
  });

  test('모바일에서도 캐러셀 조작부가 보이고 충분히 크다', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loadFeedCard(page);

    const carousel = page.getByRole('group', {
      name: '피드 작성자의 접근 가능한 피드 첨부 이미지',
    });
    const nextButton = carousel.getByRole('button', { name: '다음 이미지 보기' });
    const firstDot = carousel.getByRole('button', { name: '1번 이미지 보기' });
    await expect(nextButton).toBeVisible();

    const nextBox = await nextButton.boundingBox();
    const dotBox = await firstDot.boundingBox();
    expect(nextBox?.width).toBeGreaterThanOrEqual(44);
    expect(nextBox?.height).toBeGreaterThanOrEqual(44);
    expect(dotBox?.width).toBeGreaterThanOrEqual(24);
    expect(dotBox?.height).toBeGreaterThanOrEqual(24);

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(hasOverflow).toBe(false);
  });
});

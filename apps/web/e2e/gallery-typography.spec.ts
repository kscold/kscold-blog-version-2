import { expect, test } from '@playwright/test';
import { mockShellApis, success } from './support/api';
import { seedAdminSession } from './support/auth';

test.beforeEach(async ({ page }) => {
  await mockShellApis(page);
  await seedAdminSession(page);
  await page.route('**/api/guestbook?*', route =>
    route.fulfill({ json: success({ content: [], totalPages: 1, totalElements: 0, number: 0 }) })
  );
});

test('방명록 제목과 입력창에서 한글과 영문에 같은 가변 서체를 쓴다', async ({ page }) => {
  await page.goto('/guestbook');
  const input = page.getByTestId('guestbook-textarea');
  await expect(input).toBeVisible();
  await expect(input).toHaveCSS('font-family', /^["']?Pretendard Variable/);
  await expect(page.getByRole('heading', { level: 1, name: /방명록/ })).toHaveCSS(
    'font-family',
    /^["']?Pretendard Variable/
  );
  const loaded = await page.evaluate(async () => {
    const faces = await Promise.all([
      document.fonts.load('400 16px "Pretendard Variable"', '방명록'),
      document.fonts.load('700 16px "Pretendard Variable"', 'Guestbook'),
    ]);
    return faces.every(group => group.length > 0 && group.every(face => face.status === 'loaded'));
  });
  expect(loaded).toBe(true);
  await expect
    .poll(() =>
      page
        .locator('.guestbook-plane:visible')
        .evaluate((image: HTMLImageElement) => image.naturalWidth)
    )
    .toBeGreaterThan(0);
});

test('좁은 PC와 모바일에서 선택한 메뉴만 방명록 작성창과 같은 색으로 표시한다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/guestbook');
  const form = page.getByRole('form', { name: '방명록 작성' });
  await expect(form).toBeVisible();
  const background = await form.evaluate(el => getComputedStyle(el).backgroundColor);
  const toggle = page.getByTestId('sidebar-toggle');
  const menu = page.getByRole('navigation', { name: '모바일 메뉴' });
  const selected = menu.locator('[aria-current="page"]');
  // 스크롤바를 뺀 너비가 1024px 미만이면 접이식 메뉴가 먼저 나온다.
  if (await toggle.isVisible()) {
    await toggle.click();
    await expect(selected).toHaveText('Guestbook');
    await expect(selected).toHaveCSS('background-color', background);
    await toggle.click();
    await expect(menu).toBeHidden();
    await page.setViewportSize({ width: 1040, height: 800 });
  }
  const active = page.getByTestId('nav-link-guestbook');
  await expect(active).toBeInViewport({ ratio: 1 });
  await expect(active).toHaveAttribute('aria-current', 'page');
  await expect(active).toHaveCSS('background-color', background);
  await expect(active).toHaveCSS('animation-name', 'none');
  await expect(page.getByTestId('nav-link-info')).not.toHaveCSS('background-color', background);
  await expect(page.getByTestId('nav-link-info')).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Logout' })).toBeInViewport({ ratio: 1 });

  await page.setViewportSize({ width: 375, height: 812 });
  await toggle.click();
  await expect(selected).toHaveText('Guestbook');
  await expect(selected).toHaveCSS('background-color', background);
  await page.getByTestId('sidebar-link-blog').click();
  await expect(page).toHaveURL(/\/blog$/);
  await expect(menu).toBeHidden();
  await toggle.click();
  await expect(selected).toHaveText('Blog');
});

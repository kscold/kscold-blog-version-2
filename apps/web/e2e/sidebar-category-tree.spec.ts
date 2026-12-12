import { test, expect } from '@playwright/test';
import { mockApi, mockShellApis, success } from './support/api';

test('각 하위 카테고리를 자기 부모 아래에 한 번만 표시하고 긴 태그를 자르지 않는다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mockShellApis(page);
  const names = ['웹', '서버', '브라우저', '데이터베이스', '저장소'];
  await mockApi(
    page,
    'GET',
    '**/api/categories',
    success(
      names.map((name, i) => ({
        name,
        id: String(i),
        slug: 'branch-' + i,
        depth: [0, 0, 1, 1, 2][i],
        parent: [null, null, '0', '1', '2'][i],
        postCount: i + 1,
      }))
    )
  );
  const tag = 'LongTag'.repeat(9);
  await mockApi(
    page,
    'GET',
    '**/api/tags/index',
    success([{ name: tag, slug: 'long', postCount: 1, totalCount: 234, categoryName: '테스트' }])
  );
  await page.goto('/guestbook');
  const side = page
    .locator('aside:visible')
    .filter({ has: page.locator('a[href="/blog/branch-0"]') });
  const link = (i: number) => side.locator('a[href="/blog/branch-' + i + '"]');
  await expect(link(2)).toHaveCount(1, { timeout: 3000 });
  await expect(link(3)).toHaveCount(1);
  await expect(link(4)).toHaveCount(1);
  await expect(link(0).locator('..')).toContainText('저장소');
  await expect(link(1).locator('..')).not.toContainText('저장소');
  const long = side.getByRole('link', { name: new RegExp(tag) });
  await expect(long).toBeVisible();
  expect(await long.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  expect(await side.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

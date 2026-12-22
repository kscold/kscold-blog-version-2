import { expect, test } from '@playwright/test';
import { isolateBackendApi, mockApi, mockShellApis, success } from './support/api';
import { seedAdminSession } from './support/auth';

for (const width of [360, 1440]) {
  test(`${width}px 글 발행 창에서 긴 카테고리와 선택 목록을 입력칸 안에 표시한다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await isolateBackendApi(page);
    await mockShellApis(page);
    await seedAdminSession(page);
    await mockApi(page, 'GET', '**/api/tags', success([]));
    await mockApi(
      page,
      'GET',
      '**/api/categories',
      success([
        { id: 'root', name: '개발 이야기', slug: 'story', depth: 0 },
        {
          id: 'long',
          name: 'AgentStreamingLongCategoryWithoutWhitespaceAndEvenMoreWithoutSpace',
          slug: 'long',
          depth: 1,
          parent: 'root',
          restricted: true,
        },
        {
          id: 'korean',
          name: '인공지능 서비스를 개발하는 과정에서 만난 여러 사례와 긴 카테고리 이름',
          slug: 'examples',
          depth: 1,
          parent: 'root',
        },
      ])
    );
    await page.goto('/admin/posts/new');
    const select = page.getByTestId('post-editor-category');
    await select.selectOption('long');
    await expect(select).toHaveValue('long');
    await expect(page.getByTestId('post-publication-restricted')).toBeEnabled();
    const customizable = await select.evaluate(
      node => getComputedStyle(node).appearance === 'base-select'
    );
    if (customizable) {
      await expect
        .poll(() =>
          select.evaluate(
            node =>
              node.scrollWidth <= node.clientWidth + 1 && node.scrollHeight <= node.clientHeight + 1
          )
        )
        .toBe(true);
      await select.click();
      await expect
        .poll(() =>
          select.evaluate(node => {
            const box = node.getBoundingClientRect();
            return (
              node.matches(':open') &&
              Array.from(node.querySelectorAll('option')).every(option => {
                const item = option.getBoundingClientRect();
                return (
                  item.width > 0 &&
                  item.left >= box.left - 1 &&
                  item.right <= box.right + 1 &&
                  option.scrollWidth <= option.clientWidth + 1 &&
                  option.scrollHeight <= option.clientHeight + 1
                );
              })
            );
          })
        )
        .toBe(true);
      await page.keyboard.press('Escape');
      await expect(select).toHaveValue('long');
    }
    await select.selectOption('korean');
    await expect(select).toHaveValue('korean');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
  });
}

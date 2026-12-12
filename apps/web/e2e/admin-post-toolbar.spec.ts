import { expect, test } from '@playwright/test';
import {
  isPublicationStub,
  openPublication,
  preparePublicationBrowser,
  publicationState,
  seedPublication,
} from './support/postPublication';

test.describe('모바일 글 편집과 상단 저장', () => {
  test.skip(!isPublicationStub, '발행 확인은 로컬 스텁에서만 실행한다.');
  test.beforeEach(async ({ page }) => {
    await preparePublicationBrowser(page);
  });

  for (const width of [320, 393]) {
    test(`${width}px에서 본문 도구는 한 줄에 들어가고 긴 글에서도 열 수 있다`, async ({
      page,
      request,
    }) => {
      await page.setViewportSize({ width, height: 740 });
      const post = await seedPublication(request, { content: '편집할 내용입니다.\n\n'.repeat(40) });
      await openPublication(page, post);
      const toolbar = page.getByTestId('post-editor-toolbar');
      const more = toolbar.getByRole('button', { name: '편집 도구 더보기' });
      await expect(more).toBeVisible();
      await expect(toolbar.getByRole('button')).toHaveCount(5);
      await expect(toolbar.getByRole('button', { name: '굵게' })).toBeVisible();
      const height = await toolbar.evaluate(el => el.clientHeight);
      expect(height).toBeLessThanOrEqual(64);
      await page
        .getByTestId('post-editor-document')
        .evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top + 240));
      await expect
        .poll(() => toolbar.evaluate(el => el.getBoundingClientRect().top))
        .toBeCloseTo(64, 0);
      await more.click();
      const code = toolbar.getByRole('button', { name: '코드', exact: true });
      await expect(code).toBeVisible();
      await code.focus();
      await page.keyboard.press('Escape');
      await expect(code).not.toBeVisible();
      await expect(more).toBeFocused();
      await more.click();
      await code.click();
      await expect(page.locator('.ProseMirror pre')).toBeVisible();
      await toolbar.getByRole('button', { name: '편집 도구 접기' }).click();
      await expect(more).toHaveAttribute('aria-expanded', 'false');
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      ).toBeLessThanOrEqual(1);
      expect((await publicationState(request, post.id)).writes).toHaveLength(0);
    });
  }

  test('상단 발행 취소 시 원래 버튼으로 복귀하고 재확인할 때만 저장한다', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const post = await seedPublication(request);
    await openPublication(page, post);
    const submit = page.getByTestId('post-top-submit');
    await expect(submit).toHaveText('초안 저장');
    await page.getByTestId('post-publication-public').check();
    await expect(submit).toHaveText('발행 내용 확인');
    await submit.click();
    const confirmation = page.getByRole('dialog');
    await expect(confirmation).toBeVisible();
    await confirmation.getByRole('button', { name: '돌아가서 편집' }).click();
    await expect(submit).toBeFocused();
    expect((await publicationState(request, post.id)).writes).toHaveLength(0);
    await submit.click();
    await page.getByTestId('post-confirm-save').click();
    await expect(page.getByTestId('post-save-result')).toBeVisible();
    expect((await publicationState(request, post.id)).writes).toHaveLength(1);
  });
});

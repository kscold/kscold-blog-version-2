import { expect, test } from '@playwright/test';
import { prepareAgentChat } from './support/agent-chat';
import { seedAdminSession } from './support/auth';

test('새 글 작성기는 스크립트가 늦어도 준비된 후에만 입력과 저장을 받는다', async ({ page }) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  let resume!: () => void;
  const gate = new Promise<void>(resolve => {
    resume = resolve;
  });
  await page.route('**/_next/static/**/*.js*', async route => {
    await gate;
    await route.continue();
  });

  const title = page.getByTestId('post-editor-title');
  const excerpt = page.getByTestId('post-editor-excerpt');
  const category = page.getByTestId('post-editor-category');
  try {
    await page.goto('/admin/posts/new', { waitUntil: 'commit' });
    await expect(title).toBeVisible();
    await expect(title).toBeDisabled();
    await expect(excerpt).toBeDisabled();
    await expect(category).toBeDisabled();
    await expect(page.getByTestId('post-editor-submit')).toBeDisabled();
  } finally {
    resume();
  }

  await title.fill('첫 줄부터 남겨야 할 글');
  await excerpt.fill('새 글의 요약');
  await expect(page.locator('.ProseMirror')).toBeVisible();
  await expect(title).toHaveValue('첫 줄부터 남겨야 할 글');
  await expect(excerpt).toHaveValue('새 글의 요약');
  await expect(category).toBeEnabled();
});

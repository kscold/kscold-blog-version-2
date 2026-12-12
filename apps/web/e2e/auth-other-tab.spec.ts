import { expect, test, type Page } from '@playwright/test';
import { mockAdminDashboardApis, success } from './support/api';
import { clearAuthCookie, seedAdminSession } from './support/auth';
import { prepareAgentChat } from './support/agent-chat';

async function openOtherTab(page: Page) {
  const other = await page.context().newPage();
  await other.goto('/robots.txt');
  return other;
}

test('다른 탭에서 로그아웃하면 이미 열어 둔 관리자 통계와 대화도 가린다', async ({ page }) => {
  await prepareAgentChat(page);
  await mockAdminDashboardApis(page);
  await seedAdminSession(page);
  await page.goto('/admin');
  const usage = page.getByRole('region', { name: 'AI Agent 사용량' });
  await expect(usage).toBeVisible();
  await page.getByRole('button', { name: 'AI Agent 열기' }).click();
  const input = page.getByRole('textbox', { name: 'Agent에게 보낼 질문' });
  await input.fill('다른 탭에 넘기지 않을 질문');
  const other = await openOtherTab(page);
  await clearAuthCookie(other);
  await other.evaluate(() => localStorage.removeItem('auth-storage'));
  await page.bringToFront();
  await expect(page.getByRole('main').getByRole('alert')).toHaveText(
    '다른 탭에서 로그인 상태가 바뀌었습니다.'
  );
  await expect(usage).toHaveCount(0);
  await expect(input).toHaveCount(0);
  await expect(page.getByRole('heading', { name: '관리자 대시보드' })).toHaveCount(0);
});

test('같은 사용자의 설정 변경은 무시하고 다른 사용자의 대화는 섞지 않는다', async ({ page }) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  await page.route('**/api/vault/agent/history*', route =>
    route.fulfill({
      json: success({
        sessionId: 'agent-history-old-owner',
        messages: [
          {
            id: 'previous',
            role: 'assistant',
            content: '이전 계정의 답변',
            stages: [],
            sources: [],
          },
        ],
      }),
    })
  );
  await page.goto('/feed?chat=open');
  const previous = page.getByText('이전 계정의 답변');
  await expect(previous).toBeVisible();
  const other = await openOtherTab(page);
  await page.evaluate(() => {
    window.addEventListener('storage', () => (document.body.dataset.notified = 'yes'), {
      once: true,
    });
  });
  await other.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('auth-storage')!);
    stored.state.user.displayName = '수정된 표시 이름';
    localStorage.setItem('auth-storage', JSON.stringify(stored));
  });
  await page.bringToFront();
  await expect(page.locator('body')).toHaveAttribute('data-notified', 'yes');
  await expect(previous).toBeVisible();
  await other.evaluate(() => {
    localStorage.setItem(
      'auth-storage',
      JSON.stringify({ state: { user: { id: 'next-owner', role: 'ADMIN' } }, version: 0 })
    );
  });
  await expect(previous).toHaveCount(0);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(
    await other.evaluate(() => JSON.parse(localStorage.getItem('auth-storage')!).state.user?.id)
  ).toBe('next-owner');
});

test('권한 변경 후 늦게 도착하는 이전 사용자 정보는 복구하지 않는다', async ({ page }) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  let finish!: () => void;
  const delayed = new Promise<void>(resolve => {
    finish = resolve;
  });
  await page.route('**/api/auth/me', async route => {
    await delayed;
    await route.fulfill({ json: success({ id: 'admin-1', role: 'ADMIN' }) });
  });
  const checking = page.waitForRequest('**/api/auth/me');
  await page.goto('/feed', { waitUntil: 'domcontentloaded' });
  await checking;
  const other = await openOtherTab(page);
  try {
    await other.evaluate(() => {
      localStorage.setItem(
        'auth-storage',
        JSON.stringify({ state: { user: { id: 'admin-1', role: 'USER' } }, version: 0 })
      );
    });
    await page.bringToFront();
    await expect(page.getByRole('button', { name: '로그인 상태 다시 확인' })).toBeVisible();
  } finally {
    finish();
  }
  await expect(page.getByTestId('admin-header-link')).toHaveCount(0);
  expect(
    await other.evaluate(() => JSON.parse(localStorage.getItem('auth-storage')!).state.user?.role)
  ).toBe('USER');
});

import { test, expect } from '@playwright/test';
import { mockAdminDashboardApis, mockApi, success } from './support/api';
import { seedAdminSession } from './support/auth';
import { prepareAgentChat } from './support/agent-chat';

test('관리자 글 검색과 상태 필터는 서버에 함께 요청하고 초기화한다', async ({ page }) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  await mockAdminDashboardApis(page);
  const requests: URLSearchParams[] = [];
  await page.route('**/api/posts/admin*', async route => {
    requests.push(new URL(route.request().url()).searchParams);
    await route.fulfill({ json: success({ content: [], totalElements: 0, totalPages: 0 }) });
  });
  await page.goto('/admin/posts');
  await expect(page.getByText('포스트가 없습니다', { exact: true })).toBeVisible();
  const search = page.getByRole('search', { name: '포스트 검색' });
  await search.getByRole('searchbox').fill('  가독 & C++ ');
  await search.getByRole('button', { name: '검색', exact: true }).click();
  await expect(page.getByText('조건에 맞는 글이 없습니다.')).toBeVisible();
  await search.getByRole('combobox').selectOption('DRAFT');
  await expect.poll(() => requests.at(-1)?.get('status')).toBe('DRAFT');
  expect(requests.at(-1)?.get('query')).toBe('가독 & C++');
  expect(requests.at(-1)?.get('summary')).toBe('true');
  expect(requests.at(-1)?.get('page')).toBe('0');
  await search.getByRole('button', { name: '초기화' }).click();
  await expect(search.getByRole('searchbox')).toHaveValue('');
  await expect(search.getByRole('combobox')).toHaveValue('');
});

test('관리 메뉴 검색과 현재 화면의 Agent 사용', async ({ page }) => {
  await prepareAgentChat(page);
  await mockAdminDashboardApis(page);
  await seedAdminSession(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/admin');
  const menu = page.getByRole('navigation', { name: '관리자 메뉴' });
  const input = menu.getByRole('searchbox');
  await input.fill('스토 리지');
  await expect(menu.getByRole('link', { name: '스토리지' })).toBeVisible();
  await expect(menu.getByRole('link', { name: '카테고리' })).toHaveCount(0);
  await input.fill('없는메뉴');
  await expect(menu.getByRole('status')).toBeVisible();
  await input.press('Escape');
  await expect(menu.getByRole('link', { name: '카테고리' })).toBeVisible();
  await page.getByRole('button', { name: 'AI Agent 열기' }).click();
  await expect(page.getByRole('textbox', { name: 'Agent에게 보낼 질문' })).toHaveValue('');
  await page.getByRole('button', { name: '채팅 닫기' }).click();
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole('button', { name: 'AI Agent 열기' })).toBeFocused();
});

test('공개 글에서 질문만 준비하고 전송 전 원래 입력을 유지한다', async ({ page }) => {
  await prepareAgentChat(page);
  let sends = 0;
  page.on('request', r => {
    if (r.url().includes('/agent/chat/stream')) sends++;
  });
  await page.goto('/blog/engineering/ci-frontend-verification');
  const ask = page.getByRole('link', { name: '이 글에 대해 묻기' });
  const input = page.getByRole('textbox', { name: 'Agent에게 보낼 질문' });
  await ask.click();
  await expect(input).toHaveValue(/CI 프런트엔드 검증 글/);
  await input.fill('쓰던 질문');
  await page.getByRole('button', { name: '채팅 닫기' }).click();
  await expect(ask).toBeFocused();
  await ask.click();
  await expect(input).toHaveValue('쓰던 질문');
  expect(sends).toBe(0);
});

test('포스트 모바일 작성 중 관리자 대화에 원고를 자동으로 넣지 않는다', async ({ page }) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  await mockApi(page, 'GET', '**/api/categories', success([]));
  await page.setViewportSize({ width: 393, height: 852 });
  await page.goto('/admin/posts/new');
  const title = page.getByTestId('post-editor-title');
  await title.fill('미발행 원고 테스트');
  await page.getByRole('button', { name: 'AI Agent 열기' }).click();
  await expect(page.getByRole('textbox', { name: 'Agent에게 보낼 질문' })).toHaveValue('');
  await page.getByRole('button', { name: '채팅 닫기' }).click();
  await expect(page.getByRole('button', { name: 'AI Agent 열기' })).toBeFocused();
  await expect(title).toHaveValue('미발행 원고 테스트');
  await expect(page.getByTestId('post-editor-toolbar')).toBeVisible();
});

test('모바일 Vault에서 대화를 닫으면 원래 도구와 주소를 유지한다', async ({ page }) => {
  await prepareAgentChat(page);
  await page.setViewportSize({ width: 393, height: 852 });
  await mockApi(page, 'GET', '**/api/vault/folders*', success([]));
  await mockApi(page, 'GET', '**/api/vault/graph*', success({ nodes: [], links: [] }));
  await page.goto('/vault?folder=notes');
  const open = page.getByRole('button', { name: 'AI Agent에게 Vault 질문하기' });
  await open.click();
  await expect(page.getByRole('dialog')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(open).toBeFocused();
  await expect(page).toHaveURL(/\/vault\?folder=notes$/);
});

test('관리자가 1024px에서 공개 화면을 볼 때 로고와 메뉴가 잘리거나 겹치지 않는다', async ({
  page,
}) => {
  await prepareAgentChat(page);
  await seedAdminSession(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/feed');
  const header = page.locator('[data-chat-maximize-top]');
  await expect(header.getByTestId('admin-header-link')).toBeVisible();
  await expect(header.getByTestId('nav-link-feed')).toHaveAttribute('aria-current', 'page');
  await page.evaluate(() => document.fonts.ready);
  const fits = await header.evaluate(element => {
    const links = [...element.querySelectorAll('a,button')].filter(
      item => item.getClientRects().length
    );
    return links.every((item, i) => {
      const box = item.getBoundingClientRect();
      const before = links[i - 1]?.getBoundingClientRect();
      return (
        box.left >= (before?.right ?? 0) - 1 &&
        box.right <= innerWidth &&
        box.height <= 48 &&
        item.scrollWidth <= item.clientWidth + 1
      );
    });
  });
  expect(fits).toBe(true);
});

test('이전글로 이동해 다시 질문하면 현재 글 제목만 남고 직접 쓴 내용은 유지한다', async ({
  page,
}) => {
  await prepareAgentChat(page);
  let sends = 0;
  page.on('request', request => {
    if (request.url().includes('/agent/chat/stream')) sends++;
  });
  await page.goto('/blog/engineering/ci-frontend-verification');
  const ask = page.getByRole('link', { name: '이 글에 대해 묻기' });
  const input = page.getByRole('textbox', { name: 'Agent에게 보낼 질문' });
  const close = page.getByRole('button', { name: '채팅 닫기' });
  const nav = page.getByRole('navigation', { name: '게시글 간 이동' });
  await ask.click();
  await expect(input).toHaveValue(/CI 프런트엔드 검증 글/);
  await close.click();
  await nav.getByRole('link', { name: /이전글/ }).click();
  await expect(page).toHaveURL(/\/ci-older$/);
  await ask.click();
  await expect(input).toHaveValue('블로그 글 「CI 이전 글」의 핵심 내용을 요약해줘.');
  await input.fill('내가 쓰던 질문');
  await close.click();
  await nav.getByRole('link', { name: /다음글/ }).click();
  await expect(page).toHaveURL(/\/ci-frontend-verification$/);
  await ask.click();
  await expect(input).toHaveValue('내가 쓰던 질문');
  expect(sends).toBe(0);
});

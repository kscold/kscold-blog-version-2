import { expect, test } from '@playwright/test';
import { mockAdminDashboardApis, mockShellApis, success } from './support/api';
import { seedAdminSession } from './support/auth';

const summary = {
  categories: 4,
  tags: 38,
  feeds: 608,
  vaultNotes: 12565,
  chatRooms: 2,
  messages: 3004,
  accessRequests: 2,
  adminNightRequests: 1,
  unsettled: 3,
  settlementLimit: 30,
};

for (const width of [320, 1440]) {
  test(`관리자 현황은 목록을 받지 않고 필요한 건수만 조회한다 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 860 });
    await mockShellApis(page);
    await mockAdminDashboardApis(page);
    await seedAdminSession(page);
    const lists: string[] = [];
    const details = new Set([
      '/api/admin/access-requests',
      '/api/admin/chat/rooms',
      '/api/admin/admin-night/requests',
      '/api/admin/stack-share/settlements',
      '/api/categories',
      '/api/feeds',
      '/api/vault/notes',
      '/api/tags',
    ]);
    page.on('request', request => {
      const path = new URL(request.url()).pathname;
      if (details.has(path)) lists.push(path);
    });
    let reads = 0;
    await page.route('**/api/admin/dashboard/summary', async route => {
      reads++;
      const data =
        reads === 1
          ? summary
          : {
              ...summary,
              accessRequests: null,
              adminNightRequests: 0,
              unsettled: 0,
              chatRooms: 0,
              messages: null,
            };
      await route.fulfill({ json: success(data) });
    });
    await page.goto('/admin');
    const pending = page.getByRole('region', { name: '확인이 필요한 일' });
    const stats = page.getByRole('region', { name: '콘텐츠 현황' });
    await expect(pending.getByText('6건', { exact: true })).toBeVisible();
    await expect(
      pending.getByRole('link', { name: /최근 30건 중 입금 확인 대기/ })
    ).toHaveAttribute('href', '/admin/stack-share');
    await expect(stats.getByRole('link', { name: /전체 피드/ })).toContainText('608');
    await expect(stats.getByRole('link', { name: /Vault 노트/ })).toContainText('12,565');
    await expect(stats.getByRole('link', { name: /총 메시지/ })).toContainText('3,004');
    expect(await stats.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(
      1
    );
    expect(reads).toBe(1);
    await pending.getByRole('button', { name: '현황 새로고침' }).click();
    await expect(pending.getByRole('status')).toContainText('조회하지 못한 항목: 열람 요청');
    await expect(pending).not.toContainText('모두 처리됨');
    await expect(stats.getByRole('link', { name: /채팅방/ })).toContainText('0');
    await expect(stats.getByRole('link', { name: /총 메시지/ })).toContainText('미확인');
    expect(reads).toBe(2);
    expect(lists).toEqual([]);
  });
}

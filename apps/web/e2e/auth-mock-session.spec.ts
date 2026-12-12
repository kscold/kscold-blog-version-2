import { test, expect } from '@playwright/test';
import { clearAuthCookie, seedAdminSession } from './support/auth';

test('관리자 모의 인증도 해당 주소의 세션 쿠키가 사라지면 종료한다', async ({ page }) => {
  await seedAdminSession(page);
  await page.goto('/robots.txt');
  const status = () =>
    page.evaluate(
      async () =>
        (await fetch('/api/auth/me', { credentials: 'include', cache: 'no-store' })).status
    );
  await expect.poll(status).toBe(200);
  await clearAuthCookie(page);
  await expect.poll(status).toBe(401);
});

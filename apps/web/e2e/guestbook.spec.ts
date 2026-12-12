import { test, expect, type Page } from '@playwright/test';
import { success, mockShellApis } from './support/api';
import { seedSession } from './support/auth';

interface GuestbookEntry {
  id: string;
  authorName: string;
  isAdmin: boolean;
  canDelete: boolean;
  content: string;
  createdAt: string;
}

function pageOf(entries: GuestbookEntry[], page = 0, size = 12) {
  return {
    content: entries.slice(page * size, page * size + size),
    totalElements: entries.length,
    totalPages: Math.max(1, Math.ceil(entries.length / size)),
    size,
    number: page,
    first: page === 0,
    last: page >= Math.ceil(entries.length / size) - 1,
    empty: entries.length === 0,
  };
}

/** 로그인 사용자 시드 (auth/me 목 + 쿠키 세션) */
async function seedUser(page: Page, role: 'USER' | 'ADMIN', id: string) {
  await mockShellApis(page);
  await page.route('**/api/auth/me', async route => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(
        success({
          id,
          email: 'developerkscold@gmail.com',
          username: 'kscold',
          displayName: '김승찬',
          role,
        })
      ),
    });
  });
  await seedSession(page, {
    id,
    email: 'developerkscold@gmail.com',
    username: 'kscold',
    displayName: '김승찬',
    role,
  });
}

test.describe('방명록 사용자 시나리오', () => {
  test('비로그인 방문자는 방명록에서 안내를 보고 로그인 페이지로 이동할 수 있다', async ({
    page,
  }) => {
    await mockShellApis(page);
    await page.route('**/api/guestbook?page=0&size=12', async route => {
      if (route.request().method() !== 'GET') return route.fallback();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(success(pageOf([]))),
      });
    });

    await page.goto('/guestbook');

    const cta = page.locator('[data-testid="guestbook-login-cta"]');
    await expect(cta).toContainText('로그인하고 남기기');
    await cta.click();
    await expect(page).toHaveURL(/\/login\?redirect=%2Fguestbook/);
  });

  test('로그인 사용자는 방명록을 남기고 자신이 남긴 글을 직접 삭제할 수 있다', async ({ page }) => {
    let entries: GuestbookEntry[] = [
      {
        id: 'entry-1',
        authorName: '기존 방문자',
        isAdmin: false,
        canDelete: false,
        content: '먼저 남긴 인사입니다.',
        createdAt: '2026-04-02T09:00:00',
      },
    ];

    await seedUser(page, 'USER', 'user-1');

    // 상태 있는 목: GET 은 현재 entries, POST 는 추가, DELETE 는 제거
    await page.route('**/api/guestbook**', async route => {
      const req = route.request();
      const method = req.method();
      const url = req.url();

      if (method === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify(success(pageOf(entries))),
        });
        return;
      }
      if (method === 'POST') {
        const body = req.postDataJSON();
        const newEntry: GuestbookEntry = {
          id: 'entry-2',
          authorName: '김승찬',
          isAdmin: false,
          canDelete: true,
          content: body.content,
          createdAt: '2026-04-02T10:00:00',
        };
        entries = [newEntry, ...entries];
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify(success(newEntry, '방명록이 작성되었습니다')),
        });
        return;
      }
      if (method === 'DELETE') {
        const entryId = url.split('/').pop();
        entries = entries.filter(entry => entry.id !== entryId);
        await route.fulfill({ status: 204, body: '' });
        return;
      }
      await route.fallback();
    });

    await page.goto('/guestbook');

    await page.locator('[data-testid="guestbook-textarea"]').fill('방명록 시나리오 테스트입니다.');
    await page.locator('[data-testid="guestbook-submit"]').click();

    const entryList = page.locator('[data-testid="guestbook-entry"]');
    await expect(entryList.first()).toContainText('방명록 시나리오 테스트입니다.');

    const remove = entryList.first().locator('[data-testid="guestbook-delete"]');
    page.once('dialog', dialog => dialog.dismiss());
    await remove.click();
    await expect(entryList).toHaveCount(2);
    page.once('dialog', dialog => dialog.accept());
    await remove.click();

    await expect(entryList).toHaveCount(1);
    await expect(entryList.first()).toContainText('먼저 남긴 인사입니다.');
  });

  test('삭제 권한이 없는 방명록에는 삭제 버튼이 보이지 않는다', async ({ page }) => {
    const entries: GuestbookEntry[] = [
      {
        id: 'entry-1',
        authorName: '방문자 A',
        isAdmin: false,
        canDelete: false,
        content: '삭제 권한이 없는 글입니다.',
        createdAt: '2026-04-02T09:00:00',
      },
      {
        id: 'entry-2',
        authorName: '관리자',
        isAdmin: true,
        canDelete: true,
        content: '관리자는 직접 정리할 수 있습니다.',
        createdAt: '2026-04-02T10:00:00',
      },
    ];

    await seedUser(page, 'ADMIN', 'admin-1');
    await page.route('**/api/guestbook?page=0&size=12', async route => {
      if (route.request().method() !== 'GET') return route.fallback();
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(success(pageOf(entries))),
      });
    });

    await page.goto('/guestbook');

    const entryList = page.locator('[data-testid="guestbook-entry"]');
    await expect(entryList.nth(0).locator('[data-testid="guestbook-delete"]')).toHaveCount(0);
    await expect(entryList.nth(1).locator('[data-testid="guestbook-delete"]')).toHaveCount(1);
  });
});

test('답글 저장 실패 시 입력을 보존하고 모바일에서도 다시 보낼 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await seedUser(page, 'ADMIN', 'admin-1');
  const entry = {
    id: 'entry-1',
    authorName: '테스트',
    content: '의견',
    createdAt: '2026-12-01T00:00:00',
    canDelete: true,
    isAdmin: false,
  };
  await page.route('**/api/guestbook?*', r => r.fulfill({ json: success(pageOf([entry])) }));
  await page.route('**/api/guestbook/entry-1/reply', r =>
    r.fulfill({ status: 503, json: { success: false, message: '답글 등록 실패' } })
  );
  await page.goto('/guestbook');
  await page.getByTestId('guestbook-reply-open').click();
  const input = page.getByRole('textbox', { name: '방명록 답글' });
  await input.fill('작성 중인 답변입니다.');
  const button = page.getByTestId('guestbook-entry').getByRole('button', { name: '등록' });
  await button.click();
  await expect(button).toBeEnabled();
  await expect(input).toHaveValue('작성 중인 답변입니다.');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ).toBeLessThanOrEqual(1);
});

test('목록 장애가 빈 방명록처럼 보이지 않고 복구 후 첫 글이 보인다', async ({ page }) => {
  await mockShellApis(page);
  let failing = true;
  await page.route('**/api/guestbook?*', r =>
    failing
      ? r.fulfill({ status: 503, json: { success: false } })
      : r.fulfill({
          json: success(
            pageOf([
              {
                id: 'a',
                content: '복구한 글',
                createdAt: '2026-12-01T08:00:00',
                authorName: '방문자',
              },
            ])
          ),
        })
  );
  await page.goto('/guestbook');
  const retry = page.getByRole('button', { name: '다시 불러오기' });
  await expect(retry).toBeVisible();
  await expect(page.getByTestId('guestbook-empty-state')).toHaveCount(0);
  failing = false;
  await retry.click();
  await expect(page.getByTestId('guestbook-entry')).toContainText('복구한 글');
});

test('모바일에서는 대화 버튼이 입력창과 등록 버튼을 가리지 않고 초안을 유지한다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 350, height: 680 });
  await seedUser(page, 'USER', 'guestbook-mobile');
  await page.route('**/api/guestbook?*', route => route.fulfill({ json: success(pageOf([])) }));
  await page.goto('/guestbook');
  const submit = page.getByTestId('guestbook-submit');
  const input = page.getByTestId('guestbook-textarea');
  await input.fill('   ');
  await expect(submit).toBeDisabled();
  const draft = '안녕하세요'.repeat(100);
  await input.fill(draft);
  await expect(submit).toBeEnabled();
  await expect(page.getByText('0자 남음', { exact: true })).toBeVisible();
  const trigger = page.getByRole('button', { name: 'KSCOLD 대화 열기' });
  await expect(trigger).toHaveCount(1);
  await expect(
    page.locator('header').getByRole('button', { name: 'KSCOLD 대화 열기' })
  ).toBeVisible();
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(input).toHaveValue(draft);
  await submit.click({ trial: true });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(350);
});

test('관리자 문서 바로가기를 키보드로 펼쳤다 닫을 수 있다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await seedUser(page, 'ADMIN', 'guestbook-admin');
  await page.route('**/api/guestbook?*', route => route.fulfill({ json: success(pageOf([])) }));
  await page.goto('/guestbook');
  const nav = page.getByRole('navigation', { name: '관리자 메뉴' });
  const toggle = nav.locator('summary');
  await expect(toggle).toBeVisible();
  const link = nav.getByRole('link', { name: '경력 소스 관리' });
  await expect(link).not.toBeVisible();
  await toggle.press('Enter');
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', '/admin/documents/sources');
  await toggle.press('Enter');
  await expect(link).not.toBeVisible();
});

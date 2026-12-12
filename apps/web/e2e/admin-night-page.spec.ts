import { test, expect } from '@playwright/test';
import { success, mockApi, mockShellApis } from './support/api';
import { seedSession } from './support/auth';

const DATE_TEST_USER = {
  id: 'date-user',
  email: 'date-user@example.com',
  username: 'date-user',
  displayName: '날짜 테스트 사용자',
  role: 'USER' as const,
};

test.describe('Admin Night 공개 페이지 시나리오', () => {
  test.beforeEach(async ({ page }) => {
    await mockShellApis(page);
    await mockApi(page, 'GET', '**/api/admin-night/calendar*', success([]));
  });

  test('헤더 네비게이션에서 공개 Admin Night 페이지로 이동할 수 있다', async ({ page }) => {
    await page.setViewportSize({ width: 1600, height: 1200 });
    await page.goto('/');
    await page.locator('[data-testid="nav-link-admin-night"]').click();

    await expect(page).toHaveURL(/\/admin-night/);
    await expect(
      page.getByRole('heading', { level: 1, name: '퇴근 후, 각자 할 일을 끝내는 밤', exact: true })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: '이번 주 일정', exact: true })).toBeVisible();
    await expect(page.getByTestId('admin-night-request-login')).toHaveAttribute(
      'href',
      '/login?redirect=%2Fadmin-night%23admin-night-request'
    );
    await expect(page.locator('[data-testid="admin-night-hero-primary"]')).toHaveAttribute(
      'href',
      '#admin-night-request'
    );

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(1600);

    await page.screenshot({ path: 'test-results/screenshots/admin-night-page-desktop.png' });
  });

  test('모바일에서도 Admin Night 페이지가 가로로 깨지지 않는다', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/admin-night');

    await expect(
      page.getByRole('heading', { level: 1, name: '퇴근 후, 각자 할 일을 끝내는 밤', exact: true })
    ).toBeVisible();
    await expect(page.locator('[data-testid="admin-night-slot-tonight"]')).toBeAttached();

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(390);

    await page.screenshot({ path: 'test-results/screenshots/admin-night-page-mobile.png' });
  });

  test('종료 시간은 키보드로 조절할 수 있고 날짜를 바꿔도 유지된다', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-09-06T15:30:00.000Z'));
    await seedSession(page, DATE_TEST_USER);
    await mockApi(page, 'GET', '**/api/admin-night/requests/me', success([]));
    await page.goto('/admin-night');
    const end = page.getByRole('slider', { name: '종료 시간' });
    await end.press('Home');
    await expect(end).toHaveValue('1200');
    await end.press('End');
    await expect(end).toHaveValue('1380');
    await end.press('ArrowLeft');
    await expect(end).toHaveAttribute('aria-valuetext', '22:50');
    const next = page
      .locator('[data-testid^="admin-night-date-option-"][aria-pressed="false"]')
      .last();
    const id = await next.getAttribute('data-testid');
    await next.click();
    await expect(page.getByTestId(id!)).toHaveAttribute('aria-pressed', 'true');
    await expect(end).toHaveValue('1370');
    await expect(page.getByTestId('admin-night-request-submit')).toBeDisabled();
  });

  test('일정 조회 실패는 빈 일정과 구분하고 다시 불러올 수 있다', async ({ page }) => {
    let failed = true;
    await page.route('**/api/admin-night/calendar*', route =>
      failed
        ? route.fulfill({ status: 503, json: { message: '일정 조회 오류' } })
        : route.fallback()
    );
    await page.goto('/admin-night');
    const retry = page.getByRole('button', { name: '다시 불러오기' });
    await expect(retry).toBeVisible({ timeout: 15000 });
    const empty = page.getByText('이번 주에 확정된 일정이 없어요.');
    await expect(empty).not.toBeVisible();
    failed = false;
    await retry.click();
    await expect(empty).toBeVisible();
    await expect(retry).not.toBeVisible();
  });

  test('모바일 관심 투표에서 빠진 항목으로 초점이 이동한다', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await mockApi(
      page,
      'GET',
      '**/api/admin-night/programs/*/summary',
      success({ totalVotes: 0, interestLevelCounts: {}, interestedTopicCounts: {} })
    );
    await page.goto('/admin-night/ai-agent-bloom');
    await page.getByRole('button', { name: '관심 투표 남기기' }).click();
    const name = page.getByRole('textbox', { name: /^이름/ });
    await expect(name).toBeFocused();
    await expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320
    );
  });

  test('서버 날짜와 브라우저 날짜가 달라도 수화 뒤 서울 날짜로 안전하게 맞춘다', async ({
    page,
  }) => {
    const renderingErrors: string[] = [];
    page.on('console', message => {
      if (message.type() === 'error') renderingErrors.push(message.text());
    });
    page.on('pageerror', error => renderingErrors.push(error.message));
    await page.clock.setFixedTime(new Date('2026-09-06T15:30:00.000Z'));

    await page.goto('/admin-night');

    await expect(page.locator('[data-testid="admin-night-slot-tonight"]')).toHaveAttribute(
      'data-date',
      '2026-09-07'
    );
    await expect
      .poll(() => renderingErrors.filter(message => /hydration|#418|did not match/i.test(message)))
      .toEqual([]);
  });

  test('열린 탭이 서울 자정을 넘기면 보드와 신청일과 조회 범위를 함께 갱신한다', async ({
    page,
  }) => {
    const calendarRanges: string[] = [];
    await seedSession(page, DATE_TEST_USER);
    await mockApi(page, 'GET', '**/api/admin-night/requests/me', success([]));
    await page.route('**/api/admin-night/calendar*', async route => {
      const url = new URL(route.request().url());
      calendarRanges.push(`${url.searchParams.get('from')}|${url.searchParams.get('to')}`);
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(success([])),
      });
    });
    await page.clock.install({ time: new Date('2026-09-06T14:58:00.000Z') });

    // 저장된 사용자 정보로 폼이 먼저 보인다. 시계 이동으로 세션 검증 요청이 만료되지 않도록 기다린다.
    const verified = page.waitForResponse(
      response => new URL(response.url()).pathname === '/api/auth/me' && response.ok()
    );
    await page.goto('/admin-night');
    await (await verified).finished();
    await expect(page.getByTestId('admin-night-date-option-2026-09-06')).toBeVisible();
    await page.clock.pauseAt(new Date('2026-09-06T14:59:59.000Z'));
    await page.evaluate(() => window.dispatchEvent(new Event('focus')));

    await expect(page.locator('[data-testid="admin-night-slot-tonight"]')).toHaveAttribute(
      'data-date',
      '2026-09-06'
    );
    await expect(
      page.locator('[data-testid="admin-night-date-option-2026-09-06"]')
    ).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => calendarRanges).toContain('2026-08-31|2026-09-06');

    await page.clock.runFor(2_100);
    // 자정 타이머 뒤 React가 예약한 렌더와 브라우저 프레임도 진행시킨다.
    await page.clock.resume();

    await expect(page.locator('[data-testid="admin-night-slot-tonight"]')).toHaveAttribute(
      'data-date',
      '2026-09-07'
    );
    await expect(
      page.locator('[data-testid="admin-night-date-option-2026-09-07"]')
    ).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-testid="admin-night-date-option-2026-09-06"]')).toHaveCount(0);
    await expect.poll(() => calendarRanges).toContain('2026-09-07|2026-09-13');
  });

  test('기존 시간 포함 슬롯 키의 승인 일정도 해당 날짜 보드에 표시한다', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-09-06T12:00:00.000Z'));
    await page.route('**/api/admin-night/calendar*', async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(
          success([
            {
              id: 'legacy-schedule',
              requesterLabel: '기존 신청자',
              taskTitle: '시간 포함 키 일정',
              participationMode: 'ONLINE',
              scheduledSlot: {
                slotKey: '2026-09-06|Weekend Reset|19:00-22:00',
                date: '2026-09-06',
                weekday: '일',
                timeLabel: '19:00 - 22:00',
                focus: 'Weekend Reset',
                badgeLabel: 'Tonight',
              },
              createdAt: '2026-09-05T12:00:00',
            },
          ])
        ),
      });
    });

    await page.goto('/admin-night');

    const sundayCard = page.locator('article[data-date="2026-09-06"]');
    await expect(sundayCard.getByText('기존 신청자')).toBeVisible();
    await expect(sundayCard.getByText('시간 포함 키 일정')).toBeVisible();
  });

  test('AI Agent Bloom은 확정되지 않은 일정을 이벤트로 선언하지 않는다', async ({ page }) => {
    await page.goto('/admin-night/ai-agent-bloom');

    const jsonLd = await page.locator('#ai-agent-bloom-page').textContent();
    expect(jsonLd).not.toBeNull();
    const schema = JSON.parse(jsonLd || '{}');

    expect(schema['@type']).toBe('Service');
    expect(schema.serviceType).toContain('AI Agent');
    expect(schema).not.toHaveProperty('eventStatus');
    expect(schema).not.toHaveProperty('eventAttendanceMode');
    expect(schema).not.toHaveProperty('startDate');
    expect(schema).not.toHaveProperty('location');
  });
});

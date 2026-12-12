import { test, expect } from '@playwright/test';
import { mockShellApis, mockAdminDashboardApis, pageOf, success } from './support/api';
import { seedAdminSession } from './support/auth';

test.use({ viewport: { width: 360, height: 780 }, timezoneId: 'America/New_York' });

test.beforeEach(async ({ page }) => {
  await mockShellApis(page);
  await mockAdminDashboardApis(page);
  await seedAdminSession(page);
});

const stats = {
  sessions: 1,
  inputTokens: 1040,
  outputTokens: 130,
  answerCalls: 1,
  suggestionCalls: 1,
  daily: Array.from({ length: 7 }, (_, i) => ({
    date: '2027-01-0' + (i + 1),
    questions: 1,
    answers: 1,
    citedAnswers: 1,
    memberQuestions: 0,
    tokens: i === 6 ? 1170 : i === 5 ? 0 : null,
  })),
};

test('측정하지 않은 날과 실제 0을 구분하고 날짜별 기록에서 노트를 요청하지 않는다', async ({
  page,
}) => {
  const notes: string[] = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (url.pathname.endsWith('/vault/notes') && url.searchParams.get('size') === '50')
      notes.push(url.search);
  });
  await page.route('**/api/admin/vault/agent/usage?*', route =>
    route.fulfill({ json: success(stats) })
  );
  await page.route('**/api/admin/vault/agent/runs?*', route => {
    const date = new URL(route.request().url()).searchParams.get('date');
    return route.fulfill({
      json: success(
        pageOf(
          date === '2027-01-07'
            ? [
                {
                  id: 'day7',
                  createdAt: '2027-01-06T15:00:01Z',
                  question: '확인 질문' + 'A'.repeat(150),
                  sourceCount: 1,
                  sources: [
                    {
                      id: '1',
                      slug: 'slug',
                      title: '긴 제목' + 'B'.repeat(180),
                      excerpt: '근거 문장',
                    },
                  ],
                  answerPreview: '출처와 함께 답변',
                },
              ]
            : []
        )
      ),
    });
  });
  await page.goto('/admin');
  const usage = page.getByRole('region', { name: 'AI Agent 사용량' });
  const rows = usage.locator('tbody tr');
  await expect(rows.nth(0).locator('td').last()).toHaveText('1,170');
  await expect(rows.nth(1).locator('td').last()).toHaveText('0');
  await expect(rows.nth(2).locator('td').last()).toHaveText('-');
  await usage.getByRole('link', { name: '2027-01-07 실행 기록' }).click();
  const panel = page.getByRole('region', { name: 'Agent 실행 기록' });
  await expect(panel).toContainText('확인 질문');
  await expect(panel.locator('time')).toContainText('1월 7일');
  await panel.getByText('근거 발췌문').click();
  await expect(panel.getByText('근거 문장', { exact: false })).toBeVisible();
  await panel.getByText('답변 미리보기').click();
  await expect(panel.getByText('출처와 함께 답변')).toBeVisible();
  expect(await panel.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  await panel.getByLabel('실행일').fill('2027-01-03');
  await expect(panel).toContainText('선택한 날짜에 실행 기록이 없습니다.');
  await page.goBack();
  await expect(panel).toContainText('확인 질문');
  await panel.getByRole('button', { name: '전체 기간' }).click();
  await expect(panel).toContainText('아직 Agent 사용 기록이 없습니다.');
  expect(notes).toHaveLength(0);
});

test('갱신 실패를 이전 집계와 함께 표시하고 새로고침 후 해제한다', async ({ page }) => {
  let failed = false;
  await page.route('**/api/admin/vault/agent/usage?*', route =>
    failed
      ? route.fulfill({ status: 503, json: { success: false } })
      : route.fulfill({ json: success(stats) })
  );
  await page.goto('/admin');
  const usage = page.getByRole('region', { name: 'AI Agent 사용량' });
  const refresh = usage.getByRole('button', { name: '사용량 새로고침' });
  await expect(usage).toContainText('모델 토큰 1,170개');
  failed = true;
  await refresh.click();
  await expect(usage).toContainText('마지막으로 확인한 집계입니다.');
  await expect(usage).toContainText('모델 토큰 1,170개');
  failed = false;
  await refresh.click();
  await expect(usage).not.toContainText('마지막으로 확인한 집계입니다.');
});

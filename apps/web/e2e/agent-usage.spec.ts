import { test, expect } from '@playwright/test';
import { mockShellApis, mockAdminDashboardApis, mockApi, success } from './support/api';
import { seedAdminSession } from './support/auth';

for (const width of [320, 1440]) {
  test(`관리자 Agent 사용량 기간 전환 및 집계 누락 구분 ${width}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await mockShellApis(page);
    await mockAdminDashboardApis(page);
    await seedAdminSession(page);
    for (const days of [1, 7, 30]) {
      await mockApi(
        page,
        'GET',
        new RegExp('/api/admin/vault/agent/usage\\?days=' + days + '$'),
        success({
          sessions: days,
          inputTokens: days === 1 ? 0 : 1080,
          outputTokens: days === 1 ? 0 : 120,
          answerCalls: days === 1 ? 0 : 2,
          suggestionCalls: 0,
          daily: Array.from({ length: days }, (_, i) => ({
            date: '2026-11-' + String(i + 1).padStart(2, '0'),
            questions: 3,
            memberQuestions: 1,
            answers: 2,
            citedAnswers: 1,
          })),
        })
      );
    }
    await page.goto('/admin');
    const usage = page.getByRole('region', { name: 'AI Agent 사용량' });
    await expect(usage).toContainText('비로그인 질문 14건 · 로그인 질문 7건');
    await expect(usage).toContainText('모델 토큰 1,200개');
    await expect(usage.locator('tbody tr')).toHaveCount(7);
    await usage.getByRole('button', { name: '오늘' }).click();
    await expect(usage).toContainText('집계 기록 없음');
    await usage.getByRole('button', { name: '30일' }).click();
    await expect(usage).toContainText('비로그인 질문 60건');
    await usage.locator('summary').click();
    await expect(usage.locator('tbody tr')).toHaveCount(30);
    expect(await usage.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    for (const index of [0, 1]) {
      await mockApi(
        page,
        'GET',
        new RegExp('/api/admin/vault/agent/runs\\?page=' + index + '&size=8$'),
        success({
          content: [
            {
              id: String(index),
              question: '확인 질문 ' + index + 'x'.repeat(100),
              sources: [],
              sourceCount: 0,
            },
          ],
          totalPages: 2,
          totalElements: 9,
        })
      );
    }
    await usage.getByRole('link', { name: '최근 질문과 답변 보기' }).click();
    const panel = page.getByRole('region', { name: 'Agent 실행 기록' });
    await expect(panel).toContainText('확인 질문 0');
    await panel.getByRole('button', { name: '다음 페이지' }).click();
    await expect(panel).toContainText('확인 질문 1');
    await page.reload();
    await expect(panel).toContainText('확인 질문 0');
  });
}

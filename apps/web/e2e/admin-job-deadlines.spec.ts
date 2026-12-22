import { expect, test, type Page } from '@playwright/test';
import { jobsPath, setupJobs } from './support/adminJobs';

async function openBoard(page: Page) {
  await page.clock.setFixedTime(new Date('2025-12-31T14:58:00Z'));
  const rows = await setupJobs(page, 11);
  rows[0].posting.deadline = '2025-12-31T23:59';
  rows[1].posting.deadline = '2026-01-01T08:00';
  rows[2].posting.deadline = '2025-12-31T23:57';
  rows[3].posting.deadline = '2025-12-31';
  rows[4].posting.deadline = '2025-12-31T23:58';
  rows[5].posting.deadline = '2026-01-14T01:30';
  rows[6].posting.deadline = '2026-01-15';
  rows[7].posting.deadline = '2026-01-01';
  rows[7].progress.archived = true;
  for (const [offset, type] of ['ROLLING', 'UNTIL_FILLED', 'CLOSED'].entries()) {
    Object.assign(rows[offset + 8].posting, {
      deadlineInfo: { type, checkedOn: '2025-12-28', sourceUrl: 'https://example.org/evidence' },
    });
  }
  await page.goto(jobsPath);
  await expect(page.getByRole('button', { name: /14일 내 마감 4건/ })).toBeVisible();
  return rows;
}

test('오늘부터 14일 내 마감은 한국 시간 기준으로 지원 전 공고만 시각순으로 정렬한다', async ({
  page,
}) => {
  await openBoard(page);
  const list = page.getByRole('list', { name: '공고 목록' }).getByRole('listitem');
  await page.getByRole('button', { name: /14일 내 마감/ }).click();
  await expect(list).toHaveCount(4);
  await expect(list.nth(0)).toContainText('2025.12.31 23:58');
  await expect(list.nth(0)).toContainText('오늘 마감');
  await expect(list.nth(1).locator('time')).toHaveText('2025.12.31');
  await expect(list.nth(2)).toContainText('D-1');
  await expect(list.nth(3)).toContainText('D-14');
  await page.getByRole('button', { name: /12\.31\s*2건/ }).click();
  await expect(list).toHaveCount(2);
  await page.clock.setFixedTime(new Date('2025-12-31T14:59:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(list).toHaveCount(1);
  await page.clock.setFixedTime(new Date('2025-12-31T15:00:00Z'));
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(list).toHaveCount(0);
  await page.getByRole('button', { name: '필터 초기화' }).click();
  await expect(list).toHaveCount(5);
  await expect(list.filter({ hasText: '제품 개발 2' })).toHaveCount(0);
});

test('모바일에서 마감 확인 근거를 보고 공고 조건이 바뀌면 이전 확인일을 지운다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  const rows = await openBoard(page);
  const toggle = page.getByRole('button', { name: '단계 및 경로 필터' });
  await toggle.click();
  await page.getByLabel('진행 단계').selectOption('SAVED');
  await expect(page.getByLabel('지원 경로')).toBeVisible();
  await toggle.click();
  await expect(page.getByLabel('진행 단계')).toBeHidden();
  const filter = page.getByLabel('마감 필터');
  await filter.selectOption('CLOSED');
  const list = page.getByRole('list', { name: '공고 목록' }).getByRole('listitem');
  await expect(list).toHaveCount(2);
  await filter.selectOption('UNTIL_FILLED');
  await expect(list).toHaveCount(1);
  await expect(list).toContainText('채용 시 마감');
  await filter.selectOption('ROLLING');
  await expect(list).toHaveCount(1);
  await expect(list).toContainText('상시채용');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  ).toBeLessThanOrEqual(1);
  await list.getByRole('button').click();
  const modal = page.getByRole('dialog');
  await expect(modal.getByText('2025.12.28 확인')).toBeVisible();
  await expect(modal.getByRole('link', { name: 'example.org 기준' })).toHaveAttribute(
    'href',
    'https://example.org/evidence'
  );
  await modal.getByRole('button', { name: '수정' }).click();
  await modal.getByLabel('마감 구분').selectOption('FIXED');
  await expect(modal.getByLabel('공고 확인일')).toHaveValue('');
  await modal.getByLabel('마감일', { exact: true }).fill('2026-01-02');
  await modal.getByLabel('마감일 시각').fill('10:45');
  await modal.getByRole('button', { name: '오늘 확인' }).click();
  await expect(modal.getByLabel('공고 확인일')).toHaveValue('2025-12-31');
  await modal.getByRole('button', { name: '기록 저장' }).click();
  await expect(modal).toBeHidden();
  expect(rows[8].posting).toMatchObject({
    deadline: '2026-01-02T10:45',
    deadlineInfo: {
      type: 'FIXED',
      checkedOn: '2025-12-31',
      sourceUrl: 'https://example.org/evidence',
    },
  });
  await expect(list).toHaveCount(0);
  await filter.selectOption('FIXED');
  await expect(list.filter({ hasText: '제품 개발 8' })).toContainText('2026.01.02 10:45');
});

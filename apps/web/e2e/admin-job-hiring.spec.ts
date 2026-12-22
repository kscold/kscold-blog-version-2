import { expect, test, type Page } from '@playwright/test';
import { jobsPath, setupJobs } from './support/adminJobs';

const info = {
  fit: 'MATCH',
  type: 'INTERVIEWS',
  summary: '서류, 실무·임원 면접',
  english: 'UNLISTED',
  englishNote: '',
  certificate: 'PREFERRED',
  minimumYears: 2,
  requirements: '개인 포트폴리오 필수',
  checkedOn: '2026-01-02',
  sourceUrl: 'https://example.org/stages',
};

async function openBoard(page: Page) {
  await page.clock.setFixedTime(new Date('2026-01-04T16:00:00Z'));
  const rows = await setupJobs(page, 13);
  const variants = [
    {},
    {},
    { certificate: 'REQUIRED' },
    { english: 'TEST' },
    { minimumYears: 3 },
    { type: 'ASSIGNMENT_AND_CODING' },
    { checkedOn: '' },
    { minimumYears: null },
    {},
    {},
    { english: 'UNKNOWN' },
  ];
  variants.forEach((variant, i) =>
    Object.assign(rows[i].posting, { hiringInfo: { ...info, ...variant } })
  );
  rows[1].posting.deadline = '2026-01-07';
  rows[1].posting.referrer = '';
  rows[2].posting.deadline = '2026-01-08';
  rows[8].progress.archived = true;
  rows[9].posting.deadline = '2026-01-01';
  Object.assign(rows[12].posting, { hiringInfo: { ...info, fit: 'CHECK' } });
  Object.assign(rows[4].posting, {
    starred: true,
    hiringInfo: { ...info, fit: 'MISMATCH', minimumYears: 5 },
  });
  await page.goto(jobsPath);
  await expect(page.getByRole('button', { name: '면접 우선 1건' })).toBeVisible();
  return rows;
}

test('면접 우선은 검토한 지원 전 공고만 고르고 마감 조건과 함께 적용한다', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openBoard(page);
  const rows = page.getByRole('list', { name: '공고 목록' }).getByRole('listitem');
  await expect(rows.nth(1)).toContainText('제품 개발 1');
  await expect(rows.nth(10)).toContainText('조건 불일치');
  await page.getByRole('button', { name: '면접 우선 1건' }).click();
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('제품 개발 1');
  await expect(page.getByLabel('최소 경력')).toBeHidden();
  await page.getByRole('button', { name: '지원 조건 5' }).click();
  await expect(page.getByLabel('최소 경력')).toHaveValue('JUNIOR');
  await page.getByRole('button', { name: '14일 내 마감 1건' }).click();
  await expect(rows).toHaveCount(1);
  await expect(page.getByLabel('영어 요건')).toHaveValue('LOW');
  await page.getByRole('button', { name: '면접 우선 1건' }).click();
  await expect(rows).toHaveCount(2);
  await page.getByRole('button', { name: '면접 우선 1건' }).click();
  await expect(rows).toHaveCount(1);
  await expect(page.getByLabel('마감 필터')).toHaveValue('SOON');
  await page.getByRole('button', { name: '필터 초기화' }).click();
  await expect(rows).toHaveCount(10);
  for (const type of ['CODING', 'ASSIGNMENT']) {
    await page.getByLabel('전형 방식').selectOption(type);
    await expect(rows).toHaveCount(1);
    await expect(rows).toContainText('과제 + 코테');
  }
  await page.getByLabel('전형 방식').selectOption('UNKNOWN');
  await expect(rows).toHaveCount(1);
  await expect(rows).toContainText('제품 개발 11');
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ).toBeLessThanOrEqual(1);
});

test('지원 요건을 확인하고 수정해도 마감일과 제출 자료는 유지한다', async ({ page }) => {
  const rows = await openBoard(page);
  const before = structuredClone(rows[0]);
  await page.getByRole('button', { name: '예시회사 서버 개발 상세' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByText(info.summary)).toBeVisible();
  await expect(dialog.getByRole('link', { name: '전형 근거' })).toHaveAttribute(
    'href',
    info.sourceUrl
  );
  await dialog.getByRole('button', { name: '수정' }).click();
  await dialog.getByRole('combobox', { name: '채용 절차' }).selectOption('PRACTICAL');
  await expect(dialog.getByLabel('전형 확인일')).toHaveValue('');
  await dialog.getByLabel('최소 경력 (년)').fill('0');
  await dialog.getByLabel('영어 조건').selectOption('DOCUMENTS');
  await dialog.getByLabel('영어 사용 범위').fill('개발 문서');
  await dialog.getByLabel('전형 순서·평가 방식').fill('실시간 코드 리뷰');
  await dialog.getByRole('button', { name: '오늘로 지정' }).click();
  await dialog.getByRole('button', { name: '기록 저장' }).click();
  await expect(dialog).toBeHidden();
  expect(rows[0]).toMatchObject({
    posting: {
      deadline: before.posting.deadline,
      hiringInfo: {
        ...info,
        type: 'PRACTICAL',
        summary: '실시간 코드 리뷰',
        minimumYears: 0,
        checkedOn: '2026-01-05',
        english: 'DOCUMENTS',
        englishNote: '개발 문서',
      },
    },
    submittedText: before.submittedText,
    materials: before.materials,
    progress: before.progress,
  });
});

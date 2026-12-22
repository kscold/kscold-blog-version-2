import { expect, test } from '@playwright/test';
import { failure, mockShellApis } from './support/api';
import { jobsPath, setupJobs } from './support/adminJobs';

test('비로그인 사용자는 채용 기록을 조회하지 않고 로그인 화면으로 이동한다', async ({ page }) => {
  await mockShellApis(page);
  const calls: string[] = [];
  page.on('request', r => {
    if (r.url().includes('/api/admin/job-applications')) calls.push(r.url());
  });
  await page.goto(jobsPath);
  await expect(page).toHaveURL(/login/);
  expect(new URL(page.url()).searchParams.get('redirect')).toBe(jobsPath);
  expect(calls).toEqual([]);
});

test('같은 회사의 지원 건에만 탈락을 기록하고 제출본과 예비 공고를 보존한다', async ({ page }) => {
  const records = await setupJobs(page);
  const response = await page.goto(jobsPath);
  expect(response?.headers()['cache-control']).toContain('no-store');
  const job = page.getByRole('button', { name: '예시회사 서버 개발 상세' });
  const other = page.getByRole('button', { name: '예시회사 제품 개발 1 상세' });
  await page.getByRole('button', { name: /^추천/ }).click();
  await expect(other).toBeVisible();
  await expect(job).toBeHidden();
  await page.getByRole('button', { name: /^지원 이력/ }).click();
  await job.click();
  const panel = page.getByRole('dialog');
  await expect(
    panel.getByRole('link', { name: '서버 개발 이력서 2판 resume.pdf' })
  ).toHaveAttribute('href', '/admin/documents/doc-1/view');
  await expect(panel.getByRole('link', { name: '서버 개발 이력서 2판 다운로드' })).toHaveAttribute(
    'href',
    '/api/admin/documents/doc-1/download'
  );
  await panel.getByText('제출한 지원서 본문').click();
  await expect(panel.getByText(records[0].submittedText)).toBeVisible();
  await panel.getByRole('button', { name: '수정' }).click();
  const before = records[0];
  expect(before.version).toBe(1);
  await panel.getByLabel('현재 단계').selectOption('SCREEN_REJECTED');
  await panel.getByRole('button', { name: '기록 저장' }).click();
  await expect(panel).toBeHidden();
  expect(records[0].progress).toEqual({ ...before.progress, stage: 'SCREEN_REJECTED' });
  expect(records[0].materials).toEqual(before.materials);
  expect(records[0].submittedText).toBe(before.submittedText);
  expect(records[1].progress.stage).toBe('SAVED');
  await page.reload();
  await page.getByRole('button', { name: /^탈락/ }).click();
  await expect(other).toBeHidden();
  await job.click();
  await expect(panel.getByRole('listitem').filter({ hasText: '서류 탈락' })).toBeVisible();
  await panel.getByRole('button', { name: '보관', exact: true }).click();
  await expect(job).toBeHidden();
  await page.getByRole('button', { name: /^보관함/ }).click();
  await job.click();
  await panel.getByRole('button', { name: '복원' }).click();
  await expect(job).toBeHidden();
  expect(records[0].materials).toEqual(before.materials);
});

test('모바일에서 추천 공고와 준비 자료를 등록하고 제출 전까지 준비본으로 유지한다', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  const records = await setupJobs(page);
  await page.goto(jobsPath);
  await page.getByRole('button', { name: '공고 등록' }).click();
  const panel = page.getByRole('dialog');
  await panel.getByLabel('회사명').fill('시험회사');
  await panel.getByLabel('직무').fill('풀스택');
  await panel.getByLabel('추천인').fill('지인');
  await panel.getByLabel('마감일', { exact: true }).fill('2030-09-10');
  await panel.getByRole('button', { name: '문서함에서 선택' }).click();
  await panel.getByRole('button', { name: /보관 이력서/ }).click();
  await panel.getByRole('button', { name: '이름 또는 링크 추가' }).click();
  await panel.getByLabel('자료 이름').last().fill('직무 소개');
  await panel.getByLabel('자료 링크').fill('https://example.org/intro');
  const overflow = await panel.evaluate(el =>
    Math.max(
      ...[el, ...el.querySelectorAll('div,fieldset,section')].map(
        d => d.scrollWidth - d.clientWidth
      )
    )
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await panel.getByRole('button', { name: '기록 저장' }).click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole('button', { name: '시험회사 풀스택 상세' })).toBeVisible();
  expect(records[2].posting.deadline).toBe('2030-09-10');
  expect(records[2].materials[0]).toMatchObject({ purpose: 'PREPARATION', documentId: 'doc-1' });
  expect(records[2].materials[1].url).toBe('https://example.org/intro');
  expect(records[2].progress.appliedAt).toBe('');
  expect(
    await page.evaluate(() => document.body.scrollWidth - window.innerWidth)
  ).toBeLessThanOrEqual(1);
});

test('두 번째 응답에 있는 공고도 검색하고 검색어를 주소에 남기지 않는다', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', req => {
    if (req.url().includes('job-applications')) requests.push(req.url());
  });
  await setupJobs(page, 102);
  await page.goto(jobsPath);
  const list = page.getByRole('list', { name: '공고 목록' });
  await expect(list.getByRole('listitem')).toHaveCount(12);
  await page.getByRole('button', { name: '다음 페이지' }).click();
  await expect(page.getByRole('button', { name: '이전 페이지' })).toBeEnabled();
  await page.getByLabel('공고 검색').fill('기술기업 101');
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list.getByRole('button', { name: '기술기업 101 제품 개발 101 상세' })).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
  expect(requests.every(url => !decodeURI(url).includes('기술기업'))).toBe(true);
});

test('읽기 실패를 다시 시도할 수 있고 동시 수정 오류가 나도 작성한 문장을 보존한다', async ({
  page,
}) => {
  await setupJobs(page);
  await page.route(
    '**/api/admin/job-applications**',
    route => route.fulfill({ status: 503, json: failure('일시 오류') }),
    { times: 1 }
  );
  await page.goto(jobsPath);
  await page.getByRole('button', { name: '다시 시도' }).click({ timeout: 9000 });
  await page.getByRole('button', { name: '예시회사 서버 개발 상세' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: '수정' }).click();
  const note = dialog.getByRole('textbox', { name: '메모', exact: true });
  await note.fill('유지할 기록');
  await page.route(
    '**/api/admin/job-applications/job-0',
    route => route.fulfill({ status: 409, json: failure('다른 창에서 변경되었습니다.') }),
    { times: 1 }
  );
  await dialog.getByRole('button', { name: '기록 저장' }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await expect(note).toHaveValue('유지할 기록');
});

import { expect, test, type APIRequestContext, type Page } from '@playwright/test';
import { isolateBackendApi, mockShellApis, success, failure } from './support/api';
import { seedSession } from './support/auth';
import { isPublicationStub, RESTRICTED_CATEGORY, seedPublication } from './support/postPublication';

async function prepare(page: Page, request: APIRequestContext, login = true) {
  const post = await seedPublication(request, {
    status: 'PUBLISHED',
    categoryId: RESTRICTED_CATEGORY,
    content: '승인된 사람만 읽는 본문',
  });
  await isolateBackendApi(page);
  await mockShellApis(page);
  if (login) {
    await seedSession(page, {
      id: 'reader',
      username: 'reader',
      displayName: '독자',
      email: 'reader@example.com',
      role: 'USER',
    });
  }
  const path = '/blog/' + post.category.slug + '/' + post.slug;
  const detail = '**/api/posts/slug/' + post.slug;
  await page.route(detail, route => route.fulfill({ json: success({ ...post, content: null }) }));
  return { post, path, detail };
}

test.describe('열람 승인이 필요한 글', () => {
  test.skip(!isPublicationStub, '발행 검사 전용 로컬 스텁에서만 실행한다.');

  test('로그인 후 같은 글로 돌아가고 비로그인 화면은 공개 요약만 한 번 보여 준다', async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width: 320, height: 760 });
    const { path, post } = await prepare(page, request, false);
    const response = await page.goto(path);
    expect(await response!.text()).not.toContain(post.content);
    const login = page.getByRole('link', { name: '로그인 후 열람 요청' });
    await expect(login).toHaveAttribute('href', '/login?redirect=' + encodeURIComponent(path));
    await expect(page.getByText(post.excerpt, { exact: true })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true
    );
    await login.click();
    await expect(page).toHaveURL(
      url => url.pathname === '/login' && url.searchParams.get('redirect') === path
    );
  });

  test('권한 조회 실패는 미승인으로 처리하지 않고 다시 확인한다', async ({ page, request }) => {
    const { post, path, detail } = await prepare(page, request);
    let attempts = 0;
    await page.route(detail, route =>
      route.fulfill(
        ++attempts === 1 ? { status: 503, json: failure('일시 오류') } : { json: success(post) }
      )
    );
    await page.goto(path);
    await expect(page.getByRole('article').getByRole('alert')).toContainText(
      '열람 권한을 확인하지 못했습니다.'
    );
    await expect(page.getByRole('button', { name: '열람 요청하기' })).toHaveCount(0);
    await page.getByRole('button', { name: '다시 확인' }).click();
    await expect(page.getByText(post.content!, { exact: true })).toBeVisible();
    expect(attempts).toBe(2);
  });

  test('승인 대기는 새로고침 후에도 유지하고 승인되면 같은 화면에서 본문을 연다', async ({
    page,
    request,
  }) => {
    const { post, path, detail } = await prepare(page, request);
    let submissions = 0;
    const status = { postId: post.id, status: 'PENDING' };
    await page.route('**/api/access-requests/me', route =>
      route.fulfill({
        json: success([submissions ? status : { ...status, postId: 'other' }]),
      })
    );
    await page.route('**/api/access-requests', route => {
      submissions++;
      expect(route.request().postDataJSON()).toEqual({ postId: post.id, message: null });
      return route.fulfill({ status: 201, json: success(status) });
    });
    await page.goto(path);
    const submit = page.getByRole('button', { name: '열람 요청하기' });
    await submit.click();
    const pending = page.getByText('승인 대기 중', { exact: true });
    await expect(pending).toBeVisible();
    await page.reload();
    await expect(pending).toBeVisible();
    await expect(submit).toHaveCount(0);
    await page.route(detail, route => route.fulfill({ json: success(post) }));
    await page.getByRole('button', { name: '승인 상태 확인' }).click();
    await expect(page.getByText(post.content!, { exact: true })).toBeVisible();
    expect(submissions).toBe(1);
  });

  test('접수 중 연결이 끊어지면 중복 전송 대신 요청 내역만 확인한다', async ({ page, request }) => {
    const { post, path } = await prepare(page, request);
    let submissions = 0;
    await page.route('**/api/access-requests/me', route =>
      route.fulfill({
        json: success(submissions ? [{ postId: post.id, status: 'PENDING' }] : []),
      })
    );
    await page.route('**/api/access-requests', route => {
      submissions++;
      return route.abort('failed');
    });
    await page.goto(path);
    await page.evaluate(() => window.dispatchEvent(new Event('offline')));
    await page.getByRole('button', { name: '열람 요청하기' }).click();
    await expect(page.getByRole('article').getByRole('alert')).toContainText(
      '접수됐는지 확인하지 못했습니다'
    );
    await page.evaluate(() => window.dispatchEvent(new Event('online')));
    await page.getByRole('button', { name: '다시 확인' }).click();
    await expect(page.getByRole('heading', { name: '승인 대기 중' })).toBeVisible();
    expect(submissions).toBe(1);
  });
});

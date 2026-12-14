import { expect, test } from '@playwright/test';
import { isolateBackendApi, mockApi, mockShellApis, success } from './support/api';

test('판매 상품의 제목과 가격, 안내를 구분하고 좁은 화면에서도 잘리지 않는다', async ({ page }) => {
  await isolateBackendApi(page);
  await mockShellApis(page);
  const productName = 'AI Agent Bloom 실습 참가권';
  await mockApi(
    page,
    'GET',
    '**/api/payments/ai-agent-bloom/config',
    success({
      productName,
      configured: true,
      livePayment: true,
      totalAmount: 30000,
    })
  );
  await page.goto('/product');
  const card = page.getByRole('article');
  const title = card.getByRole('heading', { name: productName });
  const price = card.getByText('30,000원', { exact: true });
  const payment = card.getByRole('link', { name: '카카오페이로 결제하기' });
  await expect(title).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole('heading', { name: '판매 상품' })).toHaveCSS('font-weight', '700');
  await expect(card.getByText('판매중')).toHaveCSS('font-weight', '500');
  for (const element of [title, price, payment]) {
    await expect(element).toHaveCSS('font-weight', '600');
  }
  await expect(payment).toHaveAttribute('href', '/kakaopay/payment-path');
  for (const width of [1512, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await expect
      .poll(() => card.evaluate(el => el.scrollWidth - el.clientWidth))
      .toBeLessThanOrEqual(1);
  }
});

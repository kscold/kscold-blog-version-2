import { test, expect } from '@playwright/test';
import { mockShellApis } from './support/api';
import { seedAdminSession } from './support/auth';
import { mockPrivatePdf, PRIVATE_PDF_TEXT } from './support/privatePdf';

test('PDF 빠른 이동에서 화면 감지가 늦거나 여러 기록이 함께 와도 마지막 위치를 표시한다', async ({
  page,
}) => {
  await mockShellApis(page);
  await seedAdminSession(page);
  await mockPrivatePdf(page, { pageCount: 15 });
  await page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, observer) => {
          const last = entries.at(-1);
          const number = last?.target.getAttribute('data-pdf-page');
          // 선택 페이지의 통지는 보류하고 다음 페이지에는 빠른 스크롤 전후의 통지를 한 번에 전달한다.
          if (number === '9') return;
          if (number === '10' && last?.isIntersecting) {
            callback(
              [{ target: last.target, isIntersecting: false } as IntersectionObserverEntry, last],
              observer
            );
          } else callback(entries, observer);
        }, options);
      }
    };
  });
  await page.goto('/admin/documents/doc-1/view');
  await expect(page.getByTestId('pdf-page-1').locator('canvas')).toBeVisible();
  const input = page.getByTestId('pdf-viewer-page-input');
  await input.fill('9');
  await input.press('Enter');
  const current = page.getByTestId('pdf-page-9');
  await expect(current).toContainText(PRIVATE_PDF_TEXT + ' page 9', { timeout: 4000 });
  await expect(current.locator('canvas')).toBeInViewport();
  await expect(page.getByTestId('pdf-page-10')).toContainText(PRIVATE_PDF_TEXT + ' page 10');
  await expect
    .poll(() => page.getByTestId('admin-document-viewer').locator('canvas').count())
    .toBeLessThanOrEqual(8);
});

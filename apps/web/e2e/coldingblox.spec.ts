import { expect, test } from '@playwright/test';

const game = 'https://www.roblox.com/games/133324095605874/Sand-Worm-Escape';
const poster = 'https://kscold.com/coldingblox/dunes-chase.jpg';

for (const width of [320, 390, 1440]) {
  test(`폭 ${width}에서 재생 전에 게임과 투표를 선택할 수 있다`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/coldingblox?lang=ko');
    await expect(page.locator('h1')).toHaveText('도망쳐! 술래가 바뀐다');
    const play = page.getByRole('link', { name: '로블록스에서 플레이' });
    await expect(play).toHaveAttribute('href', '/go/lp-play');
    await expect(play).toBeInViewport({ ratio: 1 });
    await expect(page.locator('video')).toHaveJSProperty('paused', true);
    await expect(page.getByRole('link', { name: '인스타에서 투표' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/reel/DhNoA0KOMDD/'
    );
    await expect(page.getByRole('link', { name: '유튜브에서 투표' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/shorts/86mLLwkVp-k'
    );
    await expect(page.getByRole('link', { name: /Threads/ })).toHaveAttribute(
      'href',
      'https://www.threads.com/@coldingblox'
    );
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('link', { name: 'English' }).click();
    await expect(page.locator('h1')).toHaveText('Run! The Chaser Changes');
    const englishPlay = page.getByRole('link', { name: 'Play on Roblox' });
    await expect(englishPlay).toBeInViewport({ ratio: 1 });
    await expect(englishPlay).toHaveAttribute('href', '/go/lp-play');
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.locator('a[href$="w1Ykh0BaUP4"]')).toBeVisible();
  });
}

test('소리 없이 자동 재생하며 직접 멈추거나 다시 재생할 수 있다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/coldingblox?lang=en');
  const video = page.locator('video');
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('controls', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await video.evaluate(el => el.pause());
  await expect(video).toHaveJSProperty('paused', true);
  await video.evaluate(el => el.play());
  await expect(video).toHaveJSProperty('paused', false);
});

test('데이터 절약 중에는 사용자가 재생할 때까지 영상을 내려받지 않는다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      configurable: true,
      value: { saveData: true },
    })
  );
  const media: string[] = [];
  page.on('request', r => {
    if (r.url().endsWith('.mp4')) media.push(r.url());
  });
  await page.goto('/coldingblox?lang=ko');
  const video = page.locator('video');
  await expect(video).toHaveJSProperty('paused', true);
  await expect(video).toHaveAttribute('preload', 'none');
  expect(media).toHaveLength(0);
  await video.evaluate(el => el.play());
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  expect(media.length).toBeGreaterThan(0);
});

test('영상 전송에 실패하면 새 표지와 게임 링크를 유지한다', async ({ page }) => {
  await page.route('**/*.mp4', route => route.abort());
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/coldingblox?lang=ko');
  await expect(page.getByRole('img', { name: /모래벌레/ })).toBeVisible();
  await expect(page.locator('video')).toHaveCount(0);
  await expect(page.locator('a[href="/go/lp-play"]')).toBeVisible();
});

test('페이지와 공유 주소의 한국어·영어 미리보기가 일치한다', async ({ request }) => {
  for (const [lang, title] of [
    ['ko-KR', '도망쳐! 술래가 바뀐다'],
    ['en-US', 'Run! The Chaser Changes'],
  ]) {
    const headers = { 'User-Agent': 'Twitterbot/1.0', 'Accept-Language': lang };
    for (const path of ['/coldingblox', '/go/cb-ig', '/go/cb-yt', '/go/sw-x', '/go/lp-play']) {
      const response = await request.get(path, { headers, maxRedirects: 0 });
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain(title);
      expect(html).not.toContain('모래벌레 탈출');
      expect(html).not.toContain('Sand Worm Escape');
      expect(html).toContain(`property="og:image" content="${poster}"`);
      expect(html).toContain(`name="twitter:image" content="${poster}"`);
      expect(html).not.toContain('sand-worm-escape.jpg');
    }
  }
});

test('실제 방문과 주소 점검, 목적지가 달라진 링크는 302 이동을 유지한다', async ({ request }) => {
  const cases = [
    ['GET', 'Instagram 355 iOS', 'cb-ig', '/coldingblox'],
    ['GET', 'KAKAOTALK 11 Mobile', 'sw-x', game],
    ['HEAD', 'Twitterbot', 'sw-x', game],
    [
      'GET',
      'facebookexternalhit/1.1',
      'sw-ig',
      'https://www.roblox.com/games/1333240956058741/Other',
    ],
    ['GET', 'Discordbot', 'custom', game],
    ['GET', 'Twitterbot', 'lp-ig', 'https://www.instagram.com/coldingblox/'],
  ];
  for (const [method, ua, code, target] of cases) {
    const response = await request.fetch('/go/' + code, {
      method,
      headers: { 'User-Agent': ua },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(302);
    expect(response.headers().location).toBe(target);
    expect(response.headers()['cache-control']).toContain('no-store');
  }
});

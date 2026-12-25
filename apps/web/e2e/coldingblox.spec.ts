import { expect, test } from '@playwright/test';

const game = 'https://www.roblox.com/games/133324095605874/Sand-Worm-Escape';
const waxGame = 'https://www.roblox.com/games/91168108165086';

for (const width of [320, 390, 1440]) {
  test(`폭 ${width}에서 재생 전에 게임과 업데이트 영상을 고를 수 있다`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 800 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/coldingblox?lang=ko');
    const games = page.locator('.cb-game');
    await expect(games.locator('h2')).toHaveText(['왁뿌! 행성 땅따먹기', '도망쳐! 술래가 바뀐다']);
    const plays = page.getByRole('link', { name: '로블록스에서 플레이' });
    await expect(plays.nth(0)).toHaveAttribute('href', '/go/lp-wax');
    await expect(plays.nth(1)).toHaveAttribute('href', '/go/lp-play');
    await expect(plays.nth(0)).toBeInViewport({ ratio: 1 });
    await expect(page.locator('video').first()).toHaveJSProperty('paused', true);
    await expect(page.getByRole('link', { name: '인스타에서 보기' })).toHaveAttribute(
      'href',
      'https://www.instagram.com/reel/DhWyaPEuey8/'
    );
    await expect(page.getByRole('link', { name: '유튜브에서 보기' })).toHaveAttribute(
      'href',
      'https://www.youtube.com/shorts/qkfTg6d6XY4'
    );
    await expect(page.getByRole('link', { name: /Threads/ })).toHaveAttribute(
      'href',
      'https://www.threads.com/@coldingblox'
    );
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await page.getByRole('link', { name: 'English' }).click();
    await expect(games.locator('h2')).toHaveText([
      'Wax Squishy! Planet Takeover',
      'Run! The Chaser Changes',
    ]);
    const englishPlay = page.getByRole('link', { name: 'Play on Roblox' }).first();
    await expect(englishPlay).toBeInViewport({ ratio: 1 });
    await expect(englishPlay).toHaveAttribute('href', '/go/lp-wax');
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width);
    await expect(page.getByRole('link', { name: 'Watch on YouTube' })).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Candy Village' })).toContainText(
      'In the works'
    );
  });
}

test('첫 게임만 소리 없이 자동 재생하며 직접 멈추거나 다시 재생할 수 있다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/coldingblox?lang=en');
  const video = page.locator('video').first();
  await expect(video).toHaveJSProperty('muted', true);
  await expect(video).toHaveJSProperty('controls', true);
  await expect(video).toHaveJSProperty('playsInline', true);
  await expect.poll(() => video.evaluate(el => el.currentTime)).toBeGreaterThan(0);
  await expect(page.locator('video').nth(1)).toHaveJSProperty('paused', true);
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
  const video = page.locator('video').first();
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
  await expect(page.getByRole('img', { name: /아기 물범/ })).toBeVisible();
  await expect(page.locator('video')).toHaveCount(1);
  await expect(page.locator('a[href="/go/lp-wax"]')).toBeVisible();
  await expect(page.locator('a[href="/go/lp-play"]')).toBeVisible();
});

test('링크 모음과 게임별 공유 주소의 한국어·영어 미리보기가 알맞다', async ({ request }) => {
  const cards = [
    {
      paths: ['/coldingblox', '/go/cb-ig', '/go/cb-yt'],
      titles: { 'ko-KR': 'ColdingBlox 로블록스 게임', 'en-US': 'ColdingBlox Roblox Games' },
      posters: { 'ko-KR': 'planet-takeover-ko.jpg', 'en-US': 'planet-takeover-en.jpg' },
    },
    {
      paths: ['/go/wax', '/go/wax-ig', '/go/lp-wax'],
      titles: { 'ko-KR': '왁뿌! 행성 땅따먹기', 'en-US': 'Wax Squishy! Planet Takeover' },
      posters: { 'ko-KR': 'planet-takeover-ko.jpg', 'en-US': 'planet-takeover-en.jpg' },
    },
    {
      paths: ['/go/sw-x', '/go/lp-play'],
      titles: { 'ko-KR': '도망쳐! 술래가 바뀐다', 'en-US': 'Run! The Chaser Changes' },
      posters: { 'ko-KR': 'dunes-chase.jpg', 'en-US': 'dunes-chase.jpg' },
    },
  ];
  for (const lang of ['ko-KR', 'en-US'] as const) {
    const headers = { 'User-Agent': 'Twitterbot/1.0', 'Accept-Language': lang };
    for (const card of cards) {
      const image = 'https://kscold.com/coldingblox/' + card.posters[lang];
      for (const path of card.paths) {
        const response = await request.get(path, { headers, maxRedirects: 0 });
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        expect(html).toContain(card.titles[lang]);
        expect(html).not.toContain('모래벌레 탈출');
        expect(html).not.toContain('Sand Worm Escape');
        expect(html).toContain(`property="og:image" content="${image}"`);
        expect(html).toContain(`name="twitter:image" content="${image}"`);
      }
    }
  }
});

test('실제 방문과 주소 점검, 목적지가 달라진 링크는 302 이동을 유지한다', async ({ request }) => {
  const cases = [
    ['GET', 'Instagram 355 iOS', 'cb-ig', '/coldingblox'],
    ['GET', 'KAKAOTALK 11 Mobile', 'sw-x', game],
    ['GET', 'KAKAOTALK 11 Mobile', 'wax-ig', waxGame],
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

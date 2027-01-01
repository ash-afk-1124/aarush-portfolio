import { expect, test, type Page } from '@playwright/test';

const path = '/projects/whatifmate';

/** Stands in for YouTube, so the tests need no network and add no views. */
async function stubPlayer(page: Page) {
  const requests: string[] = [];
  await page.route(/youtube|ytimg/, (route) => {
    requests.push(route.request().url());
    return route.fulfill({ contentType: 'text/html', body: '<title>Player</title><button>Pause</button>' });
  });
  return requests;
}

test('the old address redirects permanently', async ({ page, request }) => {
  const response = await request.get('/projects/ai-video-studio', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe(path);
  await page.goto('/projects/ai-video-studio');
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'WhatIfMate' })).toBeVisible();
});

test('the homepage lists projects in the agreed order', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#work article h3')).toHaveText(['The Crown Blackjack', 'WhatIfMate', 'SUITED', 'FinSight', 'Spotify Playlist Creator']);
  await expect(page.locator('body')).not.toContainText('AI Video Studio');
  // Each title comes before its artwork.
  for (const article of await page.locator('#work article').all())
    expect(await article.evaluate((el) => el.firstElementChild?.tagName)).toBe('H3');
});

test('YouTube loads only after play, and one video plays at a time', async ({ page }) => {
  const requests = await stubPlayer(page);
  await page.goto(path);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
  await page.getByRole('link', { name: /Play video: .*sleep/ }).click();
  await expect(page.locator('iframe')).toHaveAttribute('src', /^https:\/\/www\.youtube-nocookie\.com\/embed\/AfgijPsb29g\?autoplay=1/);
  await expect(page.locator('iframe')).toHaveAttribute('title', /sleep for a whole week/);
  await expect(page.locator('iframe')).toBeFocused();
  await page.getByRole('link', { name: /Play video: .*pints/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('iframe')).toHaveCount(1);
  await expect(page.locator('iframe')).toHaveAttribute('src', /mbfZKzUY-vI/);
  await expect(page).toHaveURL(new RegExp(`${path}$`));
});

test('previews are silent, and play only under a mouse', async ({ page }) => {
  await page.goto(path);
  const poster = page.getByRole('link', { name: /Play video: .*Moon/ });
  const preview = poster.locator('video');
  const paused = () => preview.evaluate((video: HTMLVideoElement) => video.paused);
  expect(await preview.evaluate((video: HTMLVideoElement) => [video.muted, video.preload, video.paused])).toEqual([true, 'none', true]);
  await poster.hover();
  await expect.poll(paused).toBe(false);
  expect(await page.locator('video').evaluateAll((all) => all.filter((video) => !(video as HTMLVideoElement).paused).length)).toBe(1);
  await page.mouse.move(0, 0);
  await expect.poll(paused).toBe(true);
});

test('previews stay still with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(path);
  const poster = page.getByRole('link', { name: /Play video: .*Moon/ });
  await poster.hover();
  await page.waitForTimeout(400);
  expect(await poster.locator('video').evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
});

test('the pipeline steps from topic to publishing, and fits at every stage', async ({ page }) => {
  await page.goto(path);
  const names = ['Topic', 'Research', 'Script', 'Narration', 'Scene', 'Render', 'Composition', 'Checks', 'Export', 'Publish'];
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.getByRole('button', { name: 'Topic', exact: true }).click();
    for (const [i, name] of names.entries()) {
      await expect(page.getByRole('heading', { level: 3, name, exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
      const spill = await page.locator('.wim-artefact').evaluate((box) => [box.scrollHeight - box.clientHeight, box.scrollWidth - box.clientWidth]);
      expect(Math.max(...spill), `${name} at ${width}px`).toBeLessThanOrEqual(1);
      if (i < names.length - 1) await page.getByRole('button', { name: 'Next stage' }).click();
    }
    await expect(page.getByText('By hand', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Start again' }).click();
    await expect(page.getByRole('heading', { level: 3, name: 'Topic', exact: true })).toBeVisible();
  }
});

test('benchmark bars match their figures on one scale', async ({ page }) => {
  await page.goto(path);
  const check = async () => {
    for (const row of await page.locator('dl:has(.wim-bar) > div').all()) {
      const ms = parseFloat(await row.locator('dd').first().innerText());
      await expect.poll(() => row.locator('.wim-bar').evaluate((bar) => bar.getBoundingClientRect().width / (bar.parentElement?.getBoundingClientRect().width ?? 1))).toBeCloseTo(ms / 700, 2);
    }
  };
  await page.locator('.wim-bar').first().scrollIntoViewIfNeeded();
  await check();
  await page.getByRole('button', { name: 'Anatomy' }).click();
  await expect(page.getByText('Blender was not measured on this shot.')).toBeVisible();
  await expect(page.locator('.wim-bar')).toHaveCount(2);
  await check();
});

test('structured data describes the project and its public videos', async ({ page }) => {
  await page.goto(path);
  const data = JSON.parse((await page.locator('article script[type="application/ld+json"]').textContent()) ?? '');
  expect(data.name).toBe('WhatIfMate');
  expect(data.sameAs).toEqual(['https://www.youtube.com/@WhatIfMate00', 'https://www.instagram.com/whatifmate0/']);
  expect(data.video.map((video: { embedUrl: string }) => video.embedUrl.split('/').pop())).toEqual(['AfgijPsb29g', 'mbfZKzUY-vI', '6LkQHpm6EhE']);
});

test('stages and videos are readable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(path);
  await expect(page.getByRole('heading', { level: 3, name: 'Publish' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Play video: .*Moon/ })).toHaveAttribute('href', 'https://www.youtube.com/shorts/6LkQHpm6EhE');
  await context.close();
});

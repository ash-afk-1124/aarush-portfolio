import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const slugs = ['whatifmate', 'the-crown-blackjack', 'suited', 'finsight', 'spotify-playlist-creator'];
const routes = ['/', ...slugs.map((slug) => `/projects/${slug}`)];

for (const route of routes) {
  test(`${route} loads cleanly and has complete metadata`, async ({ page }) => {
    const problems: string[] = [];
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('console', (message) => message.type() === 'error' && problems.push(message.text()));
    page.on('response', (response) => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
    expect((await page.goto(route))?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page).toHaveTitle(route === '/' ? 'Aarush Sharma' : / \| Aarush Sharma$/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://portfolio.sharmaaarush.com${route === '/' ? '' : route}`);
    await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute('content', /opengraph-image/);
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  for (const theme of ['dark', 'light']) {
    test(`${route} has no axe violations in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
      await page.goto(route);
      if (route === '/') await page.locator('details').first().locator('summary').click();
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }
}

test('every internal link and anchor resolves', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const route of routes) {
    await page.goto(route);
    for (const href of await page.locator('a[href]').evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href)))
      if (href.startsWith(new URL(page.url()).origin)) seen.add(href);
  }
  const home = await (await request.get('/')).text();
  for (const href of seen) {
    const url = new URL(href);
    expect((await request.get(url.pathname)).status(), href).toBe(200);
    if (url.hash && url.pathname === '/') expect(home, href).toContain(`id="${url.hash.slice(1)}"`);
  }
  expect(seen.size).toBeGreaterThan(8);
});

test('unknown project returns a 404 page', async ({ page }) => {
  expect((await page.goto('/projects/nope'))?.status()).toBe(404);
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
});

test('robots, sitemap, icons and social images are served', async ({ request }) => {
  expect(await (await request.get('/sitemap.xml')).text()).toContain('/projects/finsight');
  expect(await (await request.get('/robots.txt')).text()).toContain('sitemap.xml');
  const paths = ['/icon.svg', '/apple-icon', '/opengraph-image', ...slugs.map((slug) => `/projects/${slug}/opengraph-image`)];
  for (const path of paths) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    expect(response.headers()['content-type'], path).toContain('image/');
  }
});

test('the menu lists sections in page order', async ({ page }) => {
  await page.goto('/');
  const ids = await page.locator('header nav').first().locator('a').evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).hash.slice(1)));
  const tops = await page.evaluate((all) => all.map((id) => document.getElementById(id)?.offsetTop ?? -1), ids);
  expect(ids).toEqual(['work', 'about', 'experience', 'contact']);
  expect(tops).toEqual([...tops].sort((a, b) => a - b));
});

test('Download CV saves the exact PDF in public/', async ({ page }) => {
  test.skip(!existsSync('public/aarush-sharma-cv.pdf'), 'No CV in this checkout');
  await page.goto('/');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download CV' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('aarush-sharma-cv.pdf');
  expect((await readFile(await download.path())).equals(await readFile('public/aarush-sharma-cv.pdf'))).toBe(true);
});

test('the About section is text only', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#about p')).toHaveCount(2);
  await expect(page.locator('#about img, #about picture')).toHaveCount(0);
});

test('GitHub is a plain profile link', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact').getByRole('link', { name: 'Connect on LinkedIn' })).toHaveAttribute('href', 'https://www.linkedin.com/in/sharmaaarush/');
  await expect(page.locator('#contact')).not.toContainText('ash-afk-1124');
  await expect(page.getByRole('heading', { name: 'Experience', exact: true })).toBeVisible();
  await expect(page.locator('#contact').getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/ash-afk-1124');
  await expect(page.getByText(/contributions/i)).toHaveCount(0);
});

test('theme choice persists and is applied before paint', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await page.reload({ waitUntil: 'commit' });
  await page.waitForSelector('body', { state: 'attached' });
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
});

test('theme sweeps across for 500ms, reverses, and survives rapid toggling', async ({ page }) => {
  await page.goto('/');
  const html = page.locator('html');
  const sweep = () =>
    page.evaluate(() => {
      const animation = document.getAnimations().find((a) => (a as CSSAnimation).animationName?.startsWith('sweep'));
      return animation && [(animation as CSSAnimation).animationName, animation.effect?.getComputedTiming().duration];
    });
  const toggle = page.getByRole('button', { name: /Switch to/ });
  const layout = () => page.evaluate(() => [scrollY, document.documentElement.scrollHeight, document.querySelector('h1')?.getBoundingClientRect().top]);
  await page.waitForTimeout(1000);
  const before = await layout();
  await toggle.click();
  await expect.poll(sweep, { intervals: [20] }).toEqual(['sweep-right', 500]);
  expect(await layout()).toEqual(before);
  await expect(html).not.toHaveAttribute('data-sweep');
  await toggle.click();
  await expect.poll(sweep, { intervals: [20] }).toEqual(['sweep-left', 500]);
  await expect(html).not.toHaveAttribute('data-sweep');
  // Five quick presses from dark must end on light, and be saved as light.
  await toggle.evaluate((button: HTMLElement) => { for (let i = 0; i < 5; i++) button.click(); });
  await expect(html).not.toHaveAttribute('data-sweep');
  await expect(html).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
});

test('theme changes at once with reduced motion or without view transitions', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(Document.prototype, 'startViewTransition', { value: undefined }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.locator('html')).not.toHaveAttribute('data-sweep');
});

test('timeline filters and expands in place', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#experience');
  await section.getByRole('button', { name: 'Internships' }).click();
  await expect(section.locator('details')).toHaveCount(2);
  await expect(section.getByRole('button', { name: 'Internships' })).toHaveAttribute('aria-pressed', 'true');
  await section.getByRole('button', { name: 'Virtual Experience' }).click();
  await expect(section.locator('details')).toHaveCount(1);
  await expect(section.getByText('Simulation', { exact: true })).toBeVisible();
  await section.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(section.getByText(/approximately 10,000 loans/)).toBeVisible();
});

test('blackjack hand steps through to the result', async ({ page }) => {
  await page.goto('/');
  const crown = page.locator('#the-crown-blackjack');
  for (let i = 0; i < 4; i++) await crown.getByRole('button', { name: 'Next move' }).click();
  await expect(crown.getByText('Wins', { exact: true })).toBeVisible();
  await expect(crown.getByRole('button', { name: 'Settle' })).toHaveAttribute('aria-pressed', 'true');
  await crown.getByRole('button', { name: 'Deal again' }).click();
  await expect(crown.getByRole('button', { name: 'Deal', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('mobile menu works by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Menu' });
  const menu = page.locator('#menu');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await menu.getByRole('link', { name: 'Experience' }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/#experience$/);
  await expect(page.locator('#experience')).toBeInViewport();
});

test('skip link comes first and moves focus to the content', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari leaves links out of the Tab order by default');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('going back returns to the same scroll position', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const link = page.locator('#finsight').getByRole('link', { name: /Read the case study/ });
  await link.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  await link.click();
  await expect(page.getByRole('heading', { level: 1, name: 'FinSight' })).toBeVisible();
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before - 5);
  expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(5);
});

test('reduced motion removes the opening sequence', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  expect(await page.evaluate(() => document.getAnimations().map((a) => (a as CSSAnimation).animationName))).toEqual(['progress']);
});

test('content and links work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('#experience details')).toHaveCount(5);
  await page.locator('#experience summary').first().click();
  await expect(page.locator('#experience details').first()).toHaveAttribute('open', '');
  await expect(page.getByRole('button', { name: /theme/ })).toHaveCount(0);
  await page.locator('#suited').getByRole('link', { name: /Read the case study/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'SUITED' })).toBeVisible();
  await context.close();
});

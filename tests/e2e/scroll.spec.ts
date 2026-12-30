import { expect, test, type Page } from '@playwright/test';

const y = (page: Page) => page.evaluate(() => scrollY);
const settled = async (page: Page) => {
  let last = -1;
  let still = 0;
  await expect
    .poll(async () => {
      const now = await y(page);
      still = now === last ? still + 1 : 0;
      last = now;
      return still;
    }, { intervals: [100] })
    .toBeGreaterThan(3);
  return last;
};
const ready = (page: Page) => page.waitForFunction(() => document.documentElement.classList.contains('lenis'));
const top = (page: Page, selector: string) => page.locator(selector).evaluate((e) => e.getBoundingClientRect().top);

/** Fires a wheel event as a given device would and reports whether the page took it over. */
const wheel = (page: Page, init: { deltaY: number; deltaMode?: number; wheelDeltaY?: number }) =>
  page.evaluate(({ wheelDeltaY, ...rest }) => {
    const event = new WheelEvent('wheel', { ...rest, bubbles: true, cancelable: true });
    if (wheelDeltaY !== undefined) Object.defineProperty(event, 'wheelDeltaY', { value: wheelDeltaY });
    document.querySelector('main')?.dispatchEvent(event);
    return event.defaultPrevented;
  }, init);

test('a mouse wheel is eased and lands exactly, with no loop left running', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.evaluate(() => {
    const request = window.requestAnimationFrame.bind(window);
    Object.assign(window, { frames: 0 });
    window.requestAnimationFrame = (callback) => { (window as unknown as { frames: number }).frames++; return request(callback); };
  });
  expect(await wheel(page, { deltaY: 300, wheelDeltaY: -360 })).toBe(true);
  expect(await settled(page)).toBe(300);
  await page.waitForTimeout(300);
  const frames = () => page.evaluate(() => (window as unknown as { frames: number }).frames);
  const before = await frames();
  await page.waitForTimeout(400);
  expect(await frames()).toBe(before);
});

test('a trackpad stays native and takes over from a moving page', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  expect(await wheel(page, { deltaY: 12, wheelDeltaY: -36 })).toBe(false);
  await page.waitForTimeout(300);
  await wheel(page, { deltaY: 2000, wheelDeltaY: -2400 });
  await page.waitForTimeout(260);
  expect(await wheel(page, { deltaY: 5, wheelDeltaY: -15 })).toBe(false);
  const held = await y(page);
  await page.waitForTimeout(250);
  expect(Math.abs((await y(page)) - held)).toBeLessThan(3);
  expect(held).toBeLessThan(2000);
});

test('section links glide to just below the header, and Back returns', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await ready(page);
  await page.locator('header').getByRole('link', { name: 'Experience' }).click();
  await page.waitForTimeout(150);
  const moving = await top(page, '#experience');
  expect(moving).toBeGreaterThan(200);
  await settled(page);
  expect(Math.abs((await top(page, '#experience')) - 80)).toBeLessThan(3);
  await expect(page).toHaveURL(/#experience$/);
  await expect(page.locator('#experience')).toBeFocused();
  await page.goBack();
  await expect.poll(() => y(page)).toBeLessThan(5);
});

test('projects open at the top even with momentum, and Back restores the place', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  const link = page.locator('#suited').getByRole('link', { name: /Read the case study/ });
  await link.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const before = await y(page);
  await wheel(page, { deltaY: 60, wheelDeltaY: -120 });
  await link.evaluate((e: HTMLElement) => e.click());
  await expect(page.getByRole('heading', { level: 1, name: 'SUITED' })).toBeVisible();
  await expect.poll(() => y(page)).toBe(0);
  await page.waitForTimeout(400);
  expect(await y(page)).toBe(0);
  expect(await wheel(page, { deltaY: 1500, wheelDeltaY: -1800 })).toBe(true);
  expect(await settled(page)).toBe(1500);
  await page.goBack();
  await expect.poll(async () => Math.abs((await y(page)) - before)).toBeLessThan(65);
  await page.locator('#suited').getByRole('link', { name: /Read the case study/ }).click();
  await page.getByRole('link', { name: 'Back to all work' }).click();
  await expect.poll(async () => Math.abs((await top(page, '#suited')) - 80)).toBeLessThan(4);
});

test('keys scroll natively and interrupt a glide', async ({ page }) => {
  await page.goto('/');
  await ready(page);
  await page.keyboard.press('End');
  await expect.poll(() => page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2)).toBe(true);
  await page.keyboard.press('Home');
  await expect.poll(() => y(page)).toBe(0);
});

test('the progress line follows the page', async ({ page }) => {
  await page.goto('/projects/finsight');
  const line = () => page.locator('.site-header').evaluate((e) => {
    const style = getComputedStyle(e, '::after');
    return { height: style.height, scale: new DOMMatrix(style.transform).a };
  });
  expect((await line()).height).toBe('2px');
  await expect.poll(async () => (await line()).scale).toBeLessThan(0.01);
  await page.evaluate(() => scrollTo(0, (document.documentElement.scrollHeight - innerHeight) / 2));
  await expect.poll(async () => Math.abs((await line()).scale - 0.5)).toBeLessThan(0.02);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(async () => (await line()).scale).toBeGreaterThan(0.99);
});

test('reduced motion makes section links immediate and stops the drift', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await ready(page);
  await page.locator('#main').getByRole('link', { name: 'Explore my work' }).click();
  await page.waitForTimeout(60);
  expect(Math.abs((await top(page, '#work')) - 80)).toBeLessThan(3);
  expect(await page.locator('.drift').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('touch scrolling is left to the browser', async ({ browser, browserName }) => {
  test.skip(browserName === 'firefox', 'Firefox has no mobile emulation');
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  await page.goto('/');
  await ready(page);
  const prevented = await page.evaluate(() => {
    const main = document.querySelector('main') as HTMLElement;
    return ['touchstart', 'touchmove', 'touchend'].map((type, i) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.assign(event, { targetTouches: [{ clientX: 100, clientY: 500 - i * 80 }], changedTouches: [] });
      main.dispatchEvent(event);
      return event.defaultPrevented;
    });
  });
  expect(prevented).toEqual([false, false, false]);
  await page.getByRole('button', { name: 'Menu' }).tap();
  await page.locator('#menu').getByRole('link', { name: 'Contact' }).tap();
  await settled(page);
  await expect(page.locator('#contact-title')).toBeInViewport();
  await context.close();
});

import { expect, test } from '@playwright/test';

const sizes = [
  [280, 653], [320, 568], [390, 844], [430, 932], [568, 320], [640, 400], [719, 900], [767, 600], [844, 390],
  [768, 1024], [1023, 700], [1024, 768], [1180, 500], [1366, 768], [1470, 956], [1920, 1080], [2560, 1440],
  [3440, 1440], [3840, 2160], [5120, 1440],
] as const;

// Small groups run in parallel, which keeps the slowest engine from holding up the suite.
const groups = Array.from({ length: 4 }, (_, i) => sizes.filter((_, index) => index % 4 === i));

for (const route of ['/', '/projects/whatifmate', '/projects/the-crown-blackjack', '/projects/spotify-playlist-creator', '/projects/nope']) {
  for (const group of groups)
  test(`${route} fits ${group.map((size) => size.join('x')).join(', ')}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    for (const [width, height] of group) {
      await page.setViewportSize({ width, height });
      const report = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        const name = (e: Element) => `${e.tagName}.${e.className} "${e.textContent?.trim().slice(0, 30)}"`;
        const visible = (e: Element) => e.checkVisibility({ visibilityProperty: true });
        const text = [...document.querySelectorAll('h1,h2,h3,p,a,button,label,li,input,textarea')].filter(visible);
        return {
          overflow: document.documentElement.scrollWidth - width,
          outside: text
            .filter((e) => !e.closest('.sr-only, .bj-stage, .wim-reel, [aria-hidden="true"], a[href="#main"]') && !e.matches('.sr-only'))
            .filter((e) => {
              const box = e.getBoundingClientRect();
              return box.width > 0 && (box.left < -1 || box.right > width + 1 || e.scrollWidth > e.clientWidth + 2) && getComputedStyle(e).display !== 'inline';
            })
            .map(name),
          small: [...document.querySelectorAll('button, .button, header a, summary')]
            .filter(visible)
            .filter((e) => e.getBoundingClientRect().height < 43.5 || e.getBoundingClientRect().width < 43.5)
            .map(name),
        };
      });
      expect(report, `${width}x${height}`).toEqual({ overflow: 0, outside: [], small: [] });
      if (route === '/') {
        // The full name is on the first screen at every size.
        const hero = await page.locator('.hero-line').last().boundingBox();
        expect(hero && hero.y + hero.height, `${width}x${height}`).toBeLessThanOrEqual(height);
      }
    }
  });
}

import { expect, test, type Page } from '@playwright/test';
import { animatedState, introDone, scrollWrapperTo, settled } from './support.ts';

/** Runs in all three projects; `ios` is WebKit with an iPhone 14 viewport. */
const PINNED = [
  ['.arrival', 'every screen'],
  ['.leonida', 'every screen'],
  ['.protagonists', 'desktop'],
  ['.vehicles', 'desktop'],
] as const;

const stageTop = (page: Page, wrapper: string) =>
  page.evaluate(
    (selector) => document.querySelector(`${selector} .pinned__stage`)!.getBoundingClientRect().top,
    wrapper,
  );

for (const [wrapper, where] of PINNED) {
  test(`holds ${wrapper} still, then releases it`, async ({ page, isMobile }) => {
    test.skip(isMobile && where === 'desktop', 'not pinned on phones');
    await page.goto('/');
    await introDone(page);

    await scrollWrapperTo(page, wrapper, 0.5);
    expect(Math.abs(await stageTop(page, wrapper))).toBeLessThanOrEqual(1);

    await scrollWrapperTo(page, wrapper, 1);
    await page.evaluate(() => window.scrollBy(0, 200));
    await expect
      .poll(async () => Math.abs((await stageTop(page, wrapper)) + 200))
      .toBeLessThan(1.5);
  });
}

test('rotating mid-pin rebuilds the scene', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'a phone gesture');
  await page.goto('/');
  await introDone(page);
  await scrollWrapperTo(page, '.leonida', 0.5);
  const { width, height } = page.viewportSize()!;

  await page.setViewportSize({ width: height, height: width });
  await settled(page);
  await page.setViewportSize({ width, height });
  await settled(page);

  await expect(page.locator('#leonida-heading')).toBeInViewport();
  await expect(page.locator('#leonida-heading')).toHaveCSS('opacity', '1');
  await scrollWrapperTo(page, '.leonida', 0.5);
  expect(Math.abs(await stageTop(page, '.leonida'))).toBeLessThanOrEqual(1);
});

test('a nav click straight after load lands composed', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile || browserName !== 'chromium', 'CPU throttling needs desktop Chromium');
  const jump = () => page.locator('.site-nav__list a[href="#vehicles"]').click();

  await page.goto('/');
  await introDone(page);
  await settled(page);
  await jump();
  await settled(page);
  const idle = await animatedState(page);

  const session = await page.context().newCDPSession(page);
  await session.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await page.goto('about:blank');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await jump();
  await introDone(page);
  await settled(page);
  expect(await animatedState(page)).toBe(idle);
  // The reference above comes from the same build, so also pin what "composed" means here: the
  // scene has built, with only the first caption showing at its start.
  const captions = await page
    .locator('.vehicle__caption')
    .evaluateAll((list) => list.map((caption) => getComputedStyle(caption).opacity));
  expect(captions).toEqual(['1', '0', '0', '0', '0']);
});

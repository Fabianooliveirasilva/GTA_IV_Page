import { expect, test } from '@playwright/test';
import { introDone, scrollToScene, settled } from './support.ts';

const SCENES = [
  'hero',
  'descent',
  'protagonists',
  'leonida',
  'nightlife',
  'vehicles',
  'trailer',
  'finale',
] as const;

/** Portrait and landscape pairs from the narrowest to the widest supported screen. */
const SIZES = [
  [360, 800],
  [800, 360],
  [390, 844],
  [844, 390],
  [768, 1024],
  [1024, 768],
  [900, 1440],
  [1440, 900],
  [2560, 1440],
] as const;

test.skip(({ isMobile }) => isMobile, 'sizes are set explicitly');

for (const [width, height] of SIZES) {
  test(`no horizontal overflow in any scene at ${width}x${height}`, async ({ page }) => {
    // Every scene waits for drawn frames; on software WebKit at 2560 wide that nears 30 s.
    test.slow();
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await introDone(page);
    for (const id of SCENES) {
      await scrollToScene(page, id);
      await settled(page);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        id,
      ).toBeLessThanOrEqual(width);
    }
  });
}

test('swaps the nightlife crop when the width crosses 767px', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 1000 });
  await page.goto('/');
  await introDone(page);
  await scrollToScene(page, 'nightlife');
  await settled(page);
  const source = () =>
    page
      .locator('.nightlife__layer img')
      .first()
      .evaluate((image: HTMLImageElement) => image.currentSrc);
  await expect.poll(source).toContain('night.l1-');

  await page.setViewportSize({ width: 700, height: 1000 });
  await expect.poll(source).toContain('night.l1.mobile-');

  // The swap moved nothing: a jump to a later scene still lands under the navigation bar.
  await scrollToScene(page, 'vehicles');
  await settled(page);
  const gap = await page.evaluate(() => {
    const scene = document.getElementById('vehicles')!;
    return scene.getBoundingClientRect().top - parseFloat(getComputedStyle(scene).scrollMarginTop);
  });
  expect(Math.abs(gap)).toBeLessThanOrEqual(2);
});

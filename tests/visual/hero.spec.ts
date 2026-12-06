import { expect, test } from '@playwright/test';
import { introDone, strongDevice, usesPlaceholderMedia } from '../e2e/support.ts';

test.describe('@visual hero', () => {
  test('after the intro', async ({ page }) => {
    await strongDevice(page);
    await page.goto('/');
    await introDone(page);
    await usesPlaceholderMedia(page);
    await page.evaluate(() => document.fonts.ready);
    await expect(page).toHaveScreenshot('hero.png');
  });
});

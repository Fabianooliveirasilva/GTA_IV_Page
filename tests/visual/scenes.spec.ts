import { expect, test } from '@playwright/test';
import {
  introDone,
  scrollArrivalTo,
  scrollToScene,
  scrollWrapperTo,
  settled,
  strongDevice,
  usesPlaceholderMedia,
} from '../e2e/support.ts';

const SIZES = [
  ['1440', 1440, 900],
  ['390', 390, 844],
] as const;

test.describe('@visual scenes', () => {
  for (const [name, width, height] of SIZES) {
    test.describe(`at ${name}`, () => {
      test.beforeEach(async ({ page }, info) => {
        test.skip(info.project.name !== 'desktop', 'sizes are set explicitly');
        await page.setViewportSize({ width, height });
        await strongDevice(page);
        await page.goto('/');
        await introDone(page);
        await usesPlaceholderMedia(page);
        await page.evaluate(() => document.fonts.ready);
      });

      test('descent, mid-progress', async ({ page }) => {
        await scrollArrivalTo(page, 0.65);
        await expect(page).toHaveScreenshot(`descent-${name}.png`);
      });

      test('protagonists', async ({ page }) => {
        await scrollToScene(page, 'protagonists');
        await settled(page);
        await expect(page).toHaveScreenshot(`protagonists-${name}.png`);
      });

      test('nightlife', async ({ page }) => {
        await scrollToScene(page, 'nightlife');
        await settled(page);
        await expect(page).toHaveScreenshot(`nightlife-${name}.png`);
      });

      test('vehicles, at the start and part-way', async ({ page }) => {
        await scrollToScene(page, 'vehicles');
        await settled(page);
        await expect(page).toHaveScreenshot(`vehicles-start-${name}.png`);
        if (name === '1440') {
          await scrollWrapperTo(page, '.vehicles', 0.6);
          await expect(page).toHaveScreenshot(`vehicles-mid-${name}.png`);
        }
      });

      test('trailer', async ({ page }) => {
        await scrollToScene(page, 'trailer');
        await settled(page);
        await expect(page).toHaveScreenshot(`trailer-${name}.png`);
      });

      test('finale', async ({ page }) => {
        await scrollToScene(page, 'finale');
        await settled(page);
        await expect(page).toHaveScreenshot(`finale-${name}.png`);
      });

      test('leonida', async ({ page }) => {
        await scrollToScene(page, 'leonida');
        await settled(page);
        await expect(page).toHaveScreenshot(`leonida-${name}.png`);
      });
    });
  }
});

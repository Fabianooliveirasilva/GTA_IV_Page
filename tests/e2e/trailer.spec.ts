import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { SCENES } from '../../src/config/scenes.ts';
import { embedUrl, TRAILER } from '../../src/config/trailer.ts';
import { introDone, scrollToScene, settled } from './support.ts';

const EMBED = embedUrl(TRAILER.id);

/** Answers YouTube locally, and records every request that goes to (or is meant for) it. */
async function watchYouTube(page: Page) {
  const seen: string[] = [];
  await page.route(/youtube|ytimg|googlevideo/, (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<title>stub</title>' }),
  );
  page.on('request', (request) => {
    if (/youtube|ytimg|googlevideo/.test(request.url())) seen.push(request.url());
  });
  return seen;
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await introDone(page);
});

test('sends no request to YouTube before the click', async ({ page }) => {
  const seen = await watchYouTube(page);
  for (const scene of SCENES) await scrollToScene(page, scene.id);
  await scrollToScene(page, 'trailer');
  await page.locator('.trailer__play').hover();
  await page.waitForLoadState('networkidle');
  expect(seen).toEqual([]);
});

for (const how of ['click', 'Enter', 'Space'] as const) {
  test(`opens by ${how}`, async ({ page }) => {
    const seen = await watchYouTube(page);
    await scrollToScene(page, 'trailer');
    await settled(page);
    const button = page.locator('.trailer__play');
    if (how === 'click') await button.click();
    else {
      await button.focus();
      await page.keyboard.press(how);
    }
    await expect(page.getByRole('dialog', { name: TRAILER.title })).toBeVisible();
    await expect.poll(() => seen).toContain(EMBED);
  });
}

for (const how of ['Escape', 'the Close button', 'a click on the backdrop'] as const) {
  test(`closes with ${how} and returns focus`, async ({ page }) => {
    await watchYouTube(page);
    await scrollToScene(page, 'trailer');
    await settled(page);
    await page.locator('.trailer__play').click();
    const dialog = page.getByRole('dialog', { name: TRAILER.title });
    await expect(dialog).toBeVisible();

    if (how === 'Escape') await page.keyboard.press('Escape');
    else if (how === 'the Close button')
      await page.getByRole('button', { name: 'Close trailer' }).click();
    else await page.mouse.click(4, 4);

    await expect(dialog).toBeHidden();
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(page.locator('.trailer__play')).toBeFocused();
  });
}

test('has no serious accessibility violation with the dialog open', async ({
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'firefox',
    'Firefox segfaults (libxul) while axe walks the pinned scenes',
  );
  await watchYouTube(page);
  await scrollToScene(page, 'trailer');
  await settled(page);
  await page.locator('.trailer__play').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(
    results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))
      .map((v) => v.id),
  ).toEqual([]);
});

import { expect, test } from '@playwright/test';
import { SCENES } from '../../src/config/scenes.ts';
import { introDone, scrollToScene, scrollToSceneCentre, watchProblems } from './support.ts';

test('loads cleanly, with no console errors, failures or third-party requests', async ({
  page,
  baseURL,
}) => {
  const problems = watchProblems(page, baseURL!);
  await page.goto('/');
  await introDone(page);
  for (const scene of SCENES) await scrollToScene(page, scene.id);
  for (const scene of [...SCENES].reverse()) await scrollToScene(page, scene.id);
  await page.waitForLoadState('networkidle');
  expect(problems).toEqual([]);
});

test('shows the artwork from the first paint and downloads it once', async ({ page }) => {
  const hero: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/hero.art')) hero.push(request.url());
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const artwork = page.locator('section.hero img');
  await artwork.waitFor({ state: 'visible' });

  const lowestOpacity = await artwork.evaluate((image) => {
    let lowest = 1;
    for (let node: Element | null = image; node; node = node.parentElement) {
      lowest = Math.min(lowest, Number(getComputedStyle(node).opacity));
    }
    return lowest;
  });
  expect(lowestOpacity).toBe(1);

  await page.waitForLoadState('networkidle');
  expect(hero).toHaveLength(1);
  expect(hero[0]).toMatch(/\.avif$/);
});

test('lets the visitor scroll during the intro, which then completes', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero h1').waitFor();
  await page.keyboard.press('PageDown');
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await introDone(page);
});

test('finishes the intro within its time budget', async ({ page }) => {
  await page.goto('/');
  await page.locator('.hero h1').waitFor();
  const started = Date.now();
  await introDone(page);
  // 1.6 s of animation plus slack for a busy test machine.
  expect(Date.now() - started).toBeLessThan(3_000);
});

test('reaches the content by keyboard through the skip link', async ({ page }) => {
  await page.goto('/');
  await introDone(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Scroll to begin' })).toBeFocused();
});

test('jumps to every scene from the navigation and marks it', async ({ page }) => {
  await page.goto('/');
  await introDone(page);
  const nav = page.getByRole('navigation', { name: 'Scenes' });
  const menu = nav.getByRole('button', { name: 'Scenes' });

  for (const scene of [...SCENES.slice(1), SCENES[0]!]) {
    if (await menu.isVisible()) await menu.click();
    const link = nav.getByRole('link', { name: `${scene.time} ${scene.navLabel}` });
    await link.click();
    await expect(page.locator(`#${scene.id}-heading`)).toBeInViewport();
    await expect(nav.locator('[aria-current="location"]')).toHaveAttribute('href', `#${scene.id}`);
  }
});

test('changes the sky with the scroll position and keeps text in step', async ({ page }) => {
  await page.goto('/');
  await introDone(page);
  const sky = page.locator('.sky');

  // A scene's sky is exact where the scene is centred: its top when pinned, its middle when tall.
  await scrollToSceneCentre(page, 'protagonists');
  await expect(sky).toHaveCSS('background-color', 'rgb(255, 122, 147)');
  await expect(page.locator('#protagonists-heading')).toHaveCSS('color', 'rgb(11, 20, 51)');

  await scrollToScene(page, 'nightlife');
  await page.evaluate(() => window.scrollBy(0, 56));
  await expect(sky).toHaveCSS('background-color', 'rgb(11, 20, 51)');
  await expect(page.locator('#nightlife')).toHaveCSS('color', 'rgb(251, 241, 236)');

  // Scrolling back restores the earlier sky exactly.
  // A scene's sky is exact where the scene is centred: its top when pinned, its middle when tall.
  await scrollToSceneCentre(page, 'protagonists');
  await expect(sky).toHaveCSS('background-color', 'rgb(255, 122, 147)');
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('shows a static page where every scene carries its own sky', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    await expect(page.locator('.sky')).toBeHidden();
    await expect(page.locator('#nightlife')).toHaveCSS('background-color', 'rgb(11, 20, 51)');
    await expect(page.locator('.hero .hero__window')).toHaveCSS('transform', 'none');
    await expect(page.getByRole('button', { name: 'Reduce effects' })).toBeDisabled();
  });
});

test('remembers the reduce-effects choice', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Reduce effects' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
});

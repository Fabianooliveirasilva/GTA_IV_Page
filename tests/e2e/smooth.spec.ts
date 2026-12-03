import { expect, test } from '@playwright/test';
import { SCENES } from '../../src/config/scenes.ts';
import { animatedState, introDone, scrollToScene, settled } from './support.ts';

test.skip(({ isMobile }) => isMobile, 'smooth scroll is for a mouse on a desktop');

const lenisRequests = (page: import('@playwright/test').Page) => {
  const urls: string[] = [];
  page.on('request', (request) => {
    if (/lenis/i.test(request.url())) urls.push(request.url());
  });
  return urls;
};

test('is not downloaded without the parameter', async ({ page }) => {
  const requests = lenisRequests(page);
  await page.goto('/');
  await introDone(page);
  await page.waitForLoadState('networkidle');
  expect(requests).toEqual([]);
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
});

test('is loaded on demand with ?smooth=1', async ({ page }) => {
  const requests = lenisRequests(page);
  await page.goto('/?smooth=1');
  await introDone(page);
  await expect(page.locator('html')).toHaveClass(/lenis/);
  expect(requests.length).toBeGreaterThan(0);
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('is absent even with ?smooth=1', async ({ page }) => {
    const requests = lenisRequests(page);
    await page.goto('/?smooth=1');
    await page.waitForLoadState('networkidle');
    expect(requests).toEqual([]);
    await expect(page.locator('html')).not.toHaveClass(/lenis/);
  });
});

test.describe('with ?smooth=1', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/?smooth=1');
    await introDone(page);
    await expect(page.locator('html')).toHaveClass(/lenis/);
  });

  test('the nav lands every scene with its heading clear of the bar', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Scenes' });
    for (const scene of [...SCENES.slice(1), SCENES[0]!]) {
      await nav.getByRole('link', { name: `${scene.time} ${scene.navLabel}` }).click();
      await expect(nav.locator('[aria-current="location"]')).toHaveAttribute(
        'href',
        `#${scene.id}`,
        { timeout: 8_000 },
      );
      await settled(page);
      const clear = await page.evaluate((id) => {
        const heading = document.getElementById(`${id}-heading`)!.getBoundingClientRect();
        const bar = document.querySelector('.site-nav')!.getBoundingClientRect().bottom;
        return heading.top >= bar - 1 && heading.bottom <= window.innerHeight;
      }, scene.id);
      expect(clear, scene.id).toBe(true);
    }
  });

  test('the skip link lands on the content and moves focus there', async ({ page }) => {
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Scroll to begin' })).toBeFocused();
  });

  test('keyboard scrolling still moves the page', async ({ page }) => {
    const y = () => page.evaluate(() => window.scrollY);
    await page.locator('main').focus();
    // A key pressed while the previous scroll is still gliding is absorbed by it: wait for rest.
    const atRest = async () => {
      let last = -1;
      await expect
        .poll(async () => {
          const now = await y();
          const still = now === last;
          last = now;
          await page.waitForTimeout(200);
          return still;
        })
        .toBe(true);
      return y();
    };
    await page.keyboard.press('PageDown');
    await expect.poll(y).toBeGreaterThan(300);
    const afterPageDown = await atRest();
    await page.keyboard.press('Space');
    await expect.poll(y).toBeGreaterThan(afterPageDown + 300);

    // Tabbing to something far below scrolls it into view.
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator('main').focus();
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      if (await page.evaluate(() => Boolean(document.activeElement?.closest('.site-footer'))))
        break;
    }
    await expect(page.locator('.site-footer a:focus')).toBeInViewport({ timeout: 8_000 });
    expect(await y()).toBeGreaterThan(1_000);
  });

  test('scenes settle to the same state as without it', async ({ page }) => {
    const states: Record<string, string> = {};
    for (const id of ['descent', 'protagonists', 'leonida']) {
      await scrollToScene(page, id);
      await settled(page);
      states[id] = await animatedState(page);
    }

    await page.goto('/');
    await introDone(page);
    for (const id of ['descent', 'protagonists', 'leonida']) {
      await scrollToScene(page, id);
      await settled(page);
      expect(await animatedState(page), id).toBe(states[id]);
    }
  });
});

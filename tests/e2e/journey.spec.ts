import { expect, test, type Page } from '@playwright/test';
import {
  animatedState,
  introDone,
  scrollToScene,
  scrollWrapperTo,
  settled,
  watchProblems,
} from './support.ts';

const SCROLLED = [
  'descent',
  'protagonists',
  'leonida',
  'nightlife',
  'vehicles',
  'trailer',
  'finale',
] as const;

/** Every scene-owned element must show its composed state, whatever order the page was reached in. */
const composed = (page: Page) =>
  page.evaluate(() => {
    const effective = (selector: string) =>
      [...document.querySelectorAll(selector)].map((element) => {
        let opacity = 1;
        for (let node: Element | null = element; node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }
        return opacity;
      });
    return {
      descent: effective('#descent-heading, .descent__copy p'),
      bios: effective('.character__bio'),
      names: effective('.leonida__names li'),
    };
  });

test.describe('journey', () => {
  test('round trip returns every animated element to its start', async ({ page }) => {
    await page.goto('/');
    await introDone(page);
    await settled(page);
    const before = await animatedState(page);

    await page.keyboard.press('End');
    await settled(page);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settled(page);

    expect(await animatedState(page)).toBe(before);
  });

  test('the descent text can be selected', async ({ page }) => {
    await page.goto('/');
    await introDone(page);
    await scrollToScene(page, 'descent');
    await settled(page);
    // The faded hero sits above the descent: it must not swallow the pointer.
    const hit = await page.locator('#descent-heading').evaluate((heading) => {
      const box = heading.getBoundingClientRect();
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return Boolean(top && heading.contains(top));
    });
    expect(hit).toBe(true);

    // Back at the start the hero takes the pointer again.
    await page.evaluate(() => window.scrollTo(0, 0));
    await settled(page);
    await expect(page.locator('.hero')).toHaveCSS('pointer-events', 'auto');
  });

  test('reload and deep link land composed', async ({ page }) => {
    await page.goto('/#leonida');
    await settled(page);
    await expect(page.locator('#leonida-heading')).toBeInViewport();
    await expect(page.locator('.hero')).toHaveAttribute('data-intro', 'done');
    expect((await composed(page)).names).toEqual([1, 1, 1, 1, 1, 1]);

    await page.goto('/');
    await introDone(page);
    await scrollToScene(page, 'protagonists');
    await settled(page);
    await page.reload();
    await settled(page);
    await expect(page.locator('#protagonists-heading')).toBeInViewport();
    expect((await composed(page)).bios).toEqual([1, 1]);
  });

  test('reduce effects mid-pin shows everything', async ({ page }) => {
    await page.goto('/');
    await introDone(page);
    await page.evaluate(() => {
      const wrapper = document.querySelector<HTMLElement>('.arrival')!;
      const top = wrapper.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + 0.3 * (wrapper.offsetHeight - window.innerHeight));
    });
    await settled(page);
    await page.getByRole('button', { name: 'Reduce effects' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

    const leftovers = await page.evaluate(
      (selectors) => {
        const problems: string[] = [];
        for (const selector of selectors) {
          for (const element of document.querySelectorAll(selector)) {
            const style = getComputedStyle(element);
            if (style.transform !== 'none')
              problems.push(`${selector} transform ${style.transform}`);
            if (style.clipPath !== 'none') problems.push(`${selector} clip ${style.clipPath}`);
            if (style.opacity !== '1' || style.visibility !== 'visible') {
              problems.push(`${selector} hidden`);
            }
          }
        }
        return problems;
      },
      [
        '.hero',
        '.hero__copy',
        '.hero__cue-slot',
        '.hero__zoom',
        '.hero__art',
        '.descent__copy',
        '#descent-heading',
        '.descent__copy p',
        '.descent__skyline',
        '.character__portrait',
        '.character__name',
        '.character__bio',
        '.leonida__cell',
        '.leonida__image',
        '.leonida__names li',
        '.vehicles__track',
        '.vehicle__caption',
        '.trailer__poster',
        '.finale__frame',
      ],
    );
    expect(leftovers).toEqual([]);
    await expect(page.locator('.hero')).toHaveCSS('pointer-events', 'auto');
    // The night that ends Leonida belongs to the animation: the static layout has none.
    await expect(page.locator('.leonida__night')).toHaveCSS('opacity', '0');
  });

  test('End key then nav jumps settle exactly', async ({ page }) => {
    // Seven scenes, each reached twice, each waiting for a smoothed scrub to settle.
    test.setTimeout(150_000);
    await page.goto('/');
    await introDone(page);

    const direct: Record<string, string> = {};
    for (const id of SCROLLED) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await settled(page);
      await scrollToScene(page, id);
      await settled(page);
      direct[id] = await animatedState(page);
    }

    for (const id of SCROLLED) {
      await page.keyboard.press('End');
      await settled(page);
      await scrollToScene(page, id);
      await settled(page);
      expect(await animatedState(page), id).toBe(direct[id]);
    }
    const state = await composed(page);
    expect(state.names).toEqual([1, 1, 1, 1, 1, 1]);
  });

  test('travels the whole page with no console errors', async ({ page, baseURL }) => {
    const problems = watchProblems(page, baseURL!);
    await page.goto('/');
    await introDone(page);
    for (const id of SCROLLED) {
      await scrollToScene(page, id);
      await settled(page);
    }
    await page.setViewportSize({ width: 1200, height: 700 });
    await settled(page);
    expect(problems).toEqual([]);
  });
});

test.describe('switching effects', () => {
  /** The scene whose stage fills the middle of the screen. */
  const sceneInView = (page: Page) =>
    page.evaluate(() =>
      document
        .elementFromPoint(window.innerWidth / 2, window.innerHeight / 2)
        ?.closest('section')
        ?.getAttribute('aria-labelledby'),
    );

  for (const id of ['protagonists', 'leonida', 'vehicles'] as const) {
    test(`keeps the visitor on ${id} both ways`, async ({ page }) => {
      await page.goto('/');
      await introDone(page);
      await scrollToScene(page, id);
      await settled(page);

      await page.getByRole('button', { name: 'Reduce effects' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
      expect(await sceneInView(page)).toBe(`${id}-heading`);

      await page.getByRole('button', { name: 'Reduce effects' }).click();
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'full');
      await settled(page);
      expect(await sceneInView(page)).toBe(`${id}-heading`);
    });
  }
});

test.describe('the nav in the middle of a pin', () => {
  test.skip(({ isMobile }) => isMobile, 'pinned wrappers are measured at desktop size');

  for (const [selector, id] of [
    ['.vehicles', 'vehicles'],
    ['.leonida', 'leonida'],
    ['.protagonists', 'protagonists'],
  ] as const) {
    test(`marks ${id} after a reload in the middle of it`, async ({ page }) => {
      await page.goto('/');
      await introDone(page);
      await scrollWrapperTo(page, selector, 0.55);
      await page.waitForTimeout(400);
      await page.reload();
      await settled(page);
      await expect(
        page.getByRole('navigation', { name: 'Scenes' }).locator('[aria-current="location"]'),
      ).toHaveAttribute('href', `#${id}`);
    });
  }

  test('shows every vehicle caption once effects are reduced', async ({ page }) => {
    await page.goto('/');
    await introDone(page);
    await scrollToScene(page, 'vehicles');
    await settled(page);
    await page.getByRole('button', { name: 'Reduce effects' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
    const captions = page.locator('.vehicle__caption');
    await expect(captions).toHaveCount(5);
    for (let i = 0; i < 5; i++) await expect(captions.nth(i)).toHaveCSS('opacity', '1');
  });
});

import { expect, test } from '@playwright/test';
import {
  introDone,
  pixelsAt,
  scrollArrivalTo,
  scrollToScene,
  scrollWrapperTo,
  settled,
  worstContrast,
} from './support.ts';

const OCEAN = [30, 159, 194];

/** Corners of the viewport, just below the navigation bar. */
async function corners(page: import('@playwright/test').Page) {
  const { width, height } = page.viewportSize()!;
  const top = 80;
  return pixelsAt(page, [
    [4, top],
    [width - 5, top],
    [4, height - 5],
    [width - 5, height - 5],
  ]);
}

test.describe('arrival scrub', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await introDone(page);
  });

  test('the letters leave the frame', async ({ page }) => {
    await scrollArrivalTo(page, 0.5);
    for (const pixel of await corners(page)) expect(pixel).not.toEqual(OCEAN);
  });

  test('arrives with both lines readable', async ({ page }) => {
    await scrollToScene(page, 'descent');
    await settled(page);
    const opacities = await page.evaluate(() =>
      ['#descent-heading', '.descent__copy p'].map((selector) => {
        let opacity = 1;
        for (let node = document.querySelector(selector); node; node = node.parentElement) {
          opacity *= Number(getComputedStyle(node).opacity);
        }
        return opacity;
      }),
    );
    expect(opacities).toEqual([1, 1]);
    expect(await worstContrast(page, '#descent-heading')).toBeGreaterThanOrEqual(4.5);
    expect(await worstContrast(page, '.descent__copy p')).toBeGreaterThanOrEqual(4.5);
  });

  test('releases the pin', async ({ page }) => {
    await scrollArrivalTo(page, 1);
    await page.evaluate(() => window.scrollBy(0, 200));
    const { stageBottom, next, height } = await page.evaluate(() => ({
      stageBottom: document.querySelector('.arrival__stage')!.getBoundingClientRect().bottom,
      next: document.querySelector('.protagonists')!.getBoundingClientRect().top,
      height: window.innerHeight,
    }));
    expect(stageBottom).toBeCloseTo(height - 200, 0);
    expect(next).toBeCloseTo(height - 200, 0);
  });

  test('scrolling back restores the hero', async ({ page }) => {
    await scrollArrivalTo(page, 1);
    await page.evaluate(() => window.scrollTo(0, 0));
    await settled(page);
    const state = await page.evaluate(() => {
      const style = (selector: string) => getComputedStyle(document.querySelector(selector)!);
      const transform = style('.hero__zoom').transform;
      return {
        zoom: transform === 'none' ? 1 : new DOMMatrix(transform).a,
        hero: style('.hero').opacity,
        copy: style('.descent__copy').opacity,
      };
    });
    expect(state.zoom).toBe(1);
    expect(state.hero).toBe('1');
    expect(state.copy).toBe('0');
  });

  test('survives a resize mid-pin', async ({ page }, info) => {
    test.skip(info.project.use.isMobile === true, 'resizes the desktop window');
    await scrollArrivalTo(page, 0.5);
    await page.setViewportSize({ width: 1200, height: 700 });
    await scrollArrivalTo(page, 0.5);
    for (const pixel of await corners(page)) expect(pixel).not.toEqual(OCEAN);
    await scrollArrivalTo(page, 0);
    expect(
      await page.evaluate(() => getComputedStyle(document.querySelector('.hero')!).opacity),
    ).toBe('1');
  });
});

test.describe('reduced motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('shows the descent as a static composition', async ({ page }) => {
    await page.goto('/');
    await scrollToScene(page, 'descent');
    await expect(page.locator('#descent-heading')).toBeInViewport();
    await expect(page.locator('.descent__copy p')).toBeInViewport();
    expect(await worstContrast(page, '#descent-heading')).toBeGreaterThanOrEqual(4.5);
    expect(await worstContrast(page, '.descent__copy p')).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe('protagonists', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await introDone(page);
  });

  test('jumping from the nav shows both portraits and bios', async ({ page }) => {
    await scrollToScene(page, 'protagonists');
    for (const id of ['jason', 'lucia']) {
      const character = page.locator(`.character--${id}`);
      await character.scrollIntoViewIfNeeded();
      await character.evaluate((element) => element.scrollIntoView({ block: 'center' }));
      await settled(page, ['.character__portrait', '.character__bio', '.character__name']);
      await expect(character.locator('.character__portrait')).toHaveCSS(
        'clip-path',
        /^inset\(0(px|%)\)$/,
      );
      await expect(character.locator('.character__bio')).toHaveCSS('opacity', '1');
      await expect(character.locator('.character__bio')).toBeInViewport();
    }
  });

  for (const [width, height] of [
    [1024, 768],
    [1440, 900],
  ] as const) {
    test(`fits ${width}x${height} with no text over a portrait`, async ({ page }, info) => {
      test.skip(info.project.use.isMobile === true, 'sizes are set explicitly');
      await page.setViewportSize({ width, height });
      await scrollToScene(page, 'protagonists');
      await settled(page, ['.character__portrait', '.character__bio', '.character__name']);

      const report = await page.evaluate(() => {
        const rect = (element: Element) => element.getBoundingClientRect();
        const portraits = [...document.querySelectorAll('.character__portrait')].map(rect);
        const words = [
          document.querySelector('#protagonists-heading')!,
          ...document.querySelectorAll('.character__name, .character__bio'),
        ].map(rect);
        const overlaps = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        const bar = rect(document.querySelector('.site-nav')!).bottom;
        return {
          textOverImage: words.some((word) =>
            portraits.some((portrait) => overlaps(word, portrait)),
          ),
          clipped: [...portraits, ...words].some(
            (box) =>
              box.top < bar - 0.5 ||
              box.bottom > window.innerHeight + 0.5 ||
              box.left < 0 ||
              box.right > window.innerWidth + 0.5,
          ),
          portraitsOverlap: overlaps(portraits[0]!, portraits[1]!),
        };
      });
      expect(report.textOverImage).toBe(false);
      expect(report.clipped).toBe(false);
      expect(report.portraitsOverlap).toBe(true);
    });
  }
});

test.describe('leonida', () => {
  const PARTS = ['.leonida__cell', '.leonida__image', '.leonida__names li'];

  for (const [width, height] of [
    [360, 740],
    [1440, 900],
  ] as const) {
    test(`postcard fits ${width}x${height} with readable names`, async ({ page }, info) => {
      test.skip(info.project.use.isMobile === true, 'sizes are set explicitly');
      await page.setViewportSize({ width, height });
      await page.goto('/');
      await introDone(page);
      await scrollToScene(page, 'leonida');
      await settled(page, PARTS);

      const names = page.locator('.leonida__names li');
      await expect(names).toHaveCount(6);
      for (let i = 0; i < 6; i++) {
        await expect(names.nth(i)).toBeInViewport();
        await expect(names.nth(i)).toHaveCSS('opacity', '1');
        expect(
          await worstContrast(page, `.leonida__names li:nth-child(${i + 1})`),
        ).toBeGreaterThanOrEqual(4.5);
      }

      const report = await page.evaluate(() => {
        const rect = (element: Element) => element.getBoundingClientRect();
        const overlaps = (a: DOMRect, b: DOMRect) =>
          a.left < b.right - 0.5 &&
          a.right > b.left + 0.5 &&
          a.top < b.bottom - 0.5 &&
          a.bottom > b.top + 0.5;
        const boxes = [...document.querySelectorAll('.leonida__names li')].map(rect);
        const cells = [...document.querySelectorAll('.leonida__cell')].map(rect);
        const heading = rect(document.querySelector('#leonida-heading')!);
        const bar = rect(document.querySelector('.site-nav')!).bottom;
        const all = [heading, ...boxes, ...cells];
        return {
          namesCollide: boxes.some((a, i) => boxes.slice(i + 1).some((b) => overlaps(a, b))),
          namesOverLetters: boxes.some((a) => cells.some((c) => overlaps(a, c))),
          headingOverLetters: cells.some((c) => overlaps(heading, c)),
          outside: all.some(
            (b) =>
              b.top < bar - 0.5 ||
              b.bottom > window.innerHeight + 0.5 ||
              b.left < -0.5 ||
              b.right > window.innerWidth + 0.5,
          ),
          scrollWidth: document.documentElement.scrollWidth,
        };
      });
      expect(report.namesCollide).toBe(false);
      expect(report.namesOverLetters).toBe(false);
      expect(report.headingOverLetters).toBe(false);
      expect(report.outside).toBe(false);
      expect(report.scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});

test.describe('nightlife', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await introDone(page);
  });

  test('layers always cover the scene', async ({ page }) => {
    for (const position of ['entering', 'leaving'] as const) {
      await page.evaluate((where) => {
        const scene = document.querySelector<HTMLElement>('section.nightlife')!;
        const top = scene.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(
          0,
          where === 'entering' ? top - window.innerHeight + 2 : top + scene.offsetHeight - 2,
        );
      }, position);
      await settled(page);
      const covered = await page.evaluate(() => {
        const scene = document.querySelector('section.nightlife')!.getBoundingClientRect();
        const layers = [...document.querySelectorAll('.nightlife__layer')];
        return (
          layers.length === 3 &&
          layers.every((layer) => {
            const box = layer.getBoundingClientRect();
            return box.top <= scene.top + 0.5 && box.bottom >= scene.bottom - 0.5;
          })
        );
      });
      expect(covered, position).toBe(true);
    }
  });

  test('arrives with the headline readable', async ({ page }) => {
    await scrollToScene(page, 'nightlife');
    await settled(page);
    await expect(page.locator('#nightlife-heading')).toHaveCSS('opacity', '1');
    expect(await worstContrast(page, '#nightlife-heading')).toBeGreaterThanOrEqual(4.5);
  });
});

test.describe('vehicles', () => {
  const frames = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const box = (element: Element) => element.getBoundingClientRect();
      const items = [...document.querySelectorAll('.vehicle')];
      return {
        first: { left: box(items[0]!).left, right: box(items[0]!).right },
        last: { left: box(items.at(-1)!).left, right: box(items.at(-1)!).right },
        width: window.innerWidth,
        captions: [...document.querySelectorAll('.vehicle__caption')].map((caption) =>
          Number(getComputedStyle(caption).opacity),
        ),
      };
    });

  test.beforeEach(async ({ page }, info) => {
    test.skip(info.project.use.isMobile === true, 'the horizontal track is a desktop layout');
    await page.goto('/');
    await introDone(page);
  });

  test('starts on the first frame', async ({ page }) => {
    await scrollToScene(page, 'vehicles');
    await settled(page);
    const state = await frames(page);
    expect(state.first.left).toBeGreaterThanOrEqual(0);
    expect(state.first.left).toBeLessThanOrEqual(64);
    expect(state.captions).toEqual([1, 0, 0, 0, 0]);
  });

  test('ends on the last frame', async ({ page }) => {
    await scrollWrapperTo(page, '.vehicles', 1);
    const state = await frames(page);
    expect(state.last.right).toBeLessThanOrEqual(state.width + 1);
    expect(state.last.right).toBeGreaterThanOrEqual(state.width - 64);
    expect(state.captions).toEqual([1, 1, 1, 1, 1]);
  });

  test('survives a resize mid-pin', async ({ page }) => {
    await scrollWrapperTo(page, '.vehicles', 0.5);
    await page.setViewportSize({ width: 1200, height: 700 });
    await scrollWrapperTo(page, '.vehicles', 1);
    const state = await frames(page);
    expect(state.last.right).toBeLessThanOrEqual(state.width + 1);
    expect(state.last.right).toBeGreaterThanOrEqual(state.width - 64);
  });

  test('reads as a still stack on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await introDone(page);
    await scrollToScene(page, 'vehicles');
    await settled(page);
    const state = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth,
      transform: getComputedStyle(document.querySelector('.vehicles__track')!).transform,
      captions: [...document.querySelectorAll('.vehicle__caption')].map(
        (c) => getComputedStyle(c).opacity,
      ),
    }));
    expect(state.overflow).toBeLessThanOrEqual(390);
    expect(state.transform).toBe('none');
    expect(state.captions).toEqual(['1', '1', '1', '1', '1']);
  });
});

test.describe('finale', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await introDone(page);
  });

  test('the footer still carries the links and the disclaimer', async ({ page }) => {
    await page.keyboard.press('End');
    await settled(page);
    const footer = page.getByRole('contentinfo');
    await expect(footer).toBeInViewport();
    await expect(footer).toContainText('Unofficial fan project.');
    const links = footer.getByRole('link');
    await expect(links).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await expect(links.nth(i)).toHaveAttribute('target', '_blank');
      await expect(links.nth(i)).toHaveAttribute('rel', /noopener noreferrer/);
    }
  });

  test('the last shot opens', async ({ page }) => {
    await scrollToScene(page, 'finale');
    await settled(page);
    await expect(page.locator('.finale__frame')).toHaveCSS('clip-path', /^inset\(0(px|%)\)$/);
    expect(await worstContrast(page, '#finale-heading')).toBeGreaterThanOrEqual(4.5);
  });

  test('takes the visitor back to the start', async ({ page }) => {
    await scrollToScene(page, 'finale');
    await settled(page);
    await page.getByRole('link', { name: 'Back to the start', exact: true }).click();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
    await expect(
      page.getByRole('navigation', { name: 'Scenes' }).locator('[aria-current="location"]'),
    ).toHaveAttribute('href', '#hero');
  });
});

test('faces stay in frame: portraits and the closing art crop from the bottom', async ({
  page,
}) => {
  await page.goto('/');
  await introDone(page);
  for (const selector of ['.character__portrait img', '.finale__frame img']) {
    for (const image of await page.locator(selector).all()) {
      await expect(image).toHaveCSS('object-position', '50% 0%');
    }
  }
});

test('nightlife: three bands, each picture sharp in its own', async ({ page, isMobile }) => {
  await page.goto('/');
  await introDone(page);
  const layers = page.locator('.nightlife__layer');
  await expect(layers.first()).toHaveCSS('mask-image', 'none');
  for (const index of [1, 2]) {
    const layer = layers.nth(index);
    await expect(layer).toHaveCSS('mix-blend-mode', 'normal');
    await expect(layer).toHaveCSS('opacity', '1');
    const mask = await layer.evaluate((element) => getComputedStyle(element).maskImage);
    expect(mask).toContain('linear-gradient');
    // Side by side on a landscape screen, stacked on a portrait one.
    expect(mask.includes('100deg')).toBe(!isMobile);
  }
});

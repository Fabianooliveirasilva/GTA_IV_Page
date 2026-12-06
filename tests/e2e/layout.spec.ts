import { expect, test } from '@playwright/test';
import { introDone, strongDevice } from './support.ts';

const SIZES = [
  [360, 740],
  [375, 500],
  [568, 320],
  [740, 360],
  [768, 1024],
  [1024, 768],
  [1280, 800],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
] as const;

for (const [width, height] of SIZES) {
  test(`fits ${width}x${height} without overflow or collisions`, async ({ page }, info) => {
    test.skip(info.project.use.isMobile === true, 'sizes are set explicitly');
    await page.setViewportSize({ width, height });
    await strongDevice(page);
    await page.goto('/');
    await introDone(page);

    const report = await page.evaluate(() => {
      const box = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const visible = [
        ...document.querySelectorAll('.site-nav a, .site-nav button, .hero__copy > *, .hero__cue'),
      ]
        .map((element) => ({ element, rect: element.getBoundingClientRect() }))
        .filter(({ rect }) => rect.width > 0);
      const bar = [box('.site-nav__wordmark'), box('.site-nav__scenes'), box('.site-nav > button')];
      const title = box('.hero__copy h1');
      const cue = box('.hero__cue');
      // Text inside a <mask> has no layout box, so the letters are measured with the same font
      // on a canvas and placed the way the stylesheet places them.
      const letters = document.querySelector<SVGTextElement>('.hero__window text')!;
      const style = getComputedStyle(letters);
      const pen = document.createElement('canvas').getContext('2d')!;
      pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const ink = pen.measureText(letters.textContent);
      const svg = box('.hero__window');
      const centre = svg.left + svg.width / 2 + new DOMMatrix(style.transform).m41;
      const middle = svg.top + svg.height * 0.42;
      const halfHeight = (ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent) / 2;
      const glyphs = {
        left: centre - ink.width / 2,
        right: centre + ink.width / 2,
        top: middle - halfHeight,
        bottom: middle + halfHeight,
      };
      return {
        lettersUnderBar: glyphs.top < box('.site-nav').bottom,
        lettersOverTitle: glyphs.bottom > title.top && glyphs.left < title.right,
        scrollWidth: document.documentElement.scrollWidth,
        offscreen: visible
          .filter(({ rect }) => rect.left < 0 || rect.right > window.innerWidth + 0.5)
          .map(({ element }) => element.textContent),
        barOverlaps: bar.slice(1).some((rect, i) => rect.left < bar[i]!.right - 0.5),
        titleUnderBar: title.top < box('.site-nav').bottom,
        cueOverCopy: cue.top < box('.hero__copy').bottom && cue.left < title.right - 0.5,
        windowWidth: [glyphs.left, glyphs.right],
        firstScreenBottom: Math.max(box('.hero__copy').bottom, cue.bottom),
      };
    });

    expect(report.scrollWidth).toBeLessThanOrEqual(width);
    expect(report.offscreen).toEqual([]);
    expect(report.barOverlaps).toBe(false);
    expect(report.titleUnderBar).toBe(false);
    expect(report.cueOverCopy).toBe(false);
    expect(report.windowWidth[0]).toBeGreaterThanOrEqual(0);
    expect(report.windowWidth[1]).toBeGreaterThan(report.windowWidth[0]!);
    expect(report.windowWidth[1]).toBeLessThanOrEqual(width);
    // Title, subtitle and cue are all visible before any scrolling.
    expect(report.firstScreenBottom).toBeLessThanOrEqual(height);
    expect(report.lettersUnderBar).toBe(false);
    expect(report.lettersOverTitle).toBe(false);
  });
}

for (const [width, height] of [
  [568, 320],
  [740, 360],
] as const) {
  test(`shows every line of scenes 02–08 unclipped at ${width}x${height}`, async ({
    page,
  }, info) => {
    test.skip(info.project.use.isMobile === true, 'sizes are set explicitly');
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await introDone(page);

    const lines = [
      '#descent-heading',
      '.descent__copy p',
      '#protagonists-heading',
      '.character__name',
      '.character__bio',
      '#leonida-heading',
      '.leonida__names li',
      '#nightlife-heading',
      '#vehicles-heading',
      '.vehicle__caption',
      '#trailer-heading',
      '.trailer__play',
      '.trailer__note',
      '#finale-heading',
      '.finale__back',
    ];
    for (const selector of lines) {
      const count = await page.locator(selector).count();
      for (let index = 0; index < count; index++) {
        const line = page.locator(selector).nth(index);
        await line.evaluate((element) => element.scrollIntoView({ block: 'center' }));
        const read = () =>
          line.evaluate((element) => {
            const box = element.getBoundingClientRect();
            const bar = document.querySelector('.site-nav')!.getBoundingClientRect().bottom;
            const hit = document.elementFromPoint(
              box.left + box.width / 2,
              box.top + box.height / 2,
            );
            return {
              inside:
                box.top >= bar - 0.5 &&
                box.bottom <= window.innerHeight + 0.5 &&
                box.left >= -0.5 &&
                box.right <= window.innerWidth + 0.5,
              onTop: Boolean(hit && (element.contains(hit) || hit.contains(element))),
              opacity: getComputedStyle(element).opacity,
            };
          });
        // Polled: a scrubbed line catches up with the scroll position a frame or so later.
        await expect
          .poll(read, { message: `${selector} #${index}`, timeout: 3_000 })
          .toEqual({ inside: true, onTop: true, opacity: '1' });
      }
    }
  });
}

test('the weak-device hint fits at 360 wide and takes no click', async ({ page }, info) => {
  test.skip(info.project.use.isMobile === true, 'sizes are set explicitly');
  await page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 4 });
    Object.defineProperty(Navigator.prototype, 'deviceMemory', { get: () => 4 });
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await introDone(page);

  const hint = page.getByText('Slow device? Try this.');
  await expect(hint).toBeInViewport({ ratio: 1 });
  const box = (await hint.boundingBox())!;
  const bar = (await page.locator('.site-nav').boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(bar.y + bar.height - 1);
  await expect(hint).toHaveCSS('pointer-events', 'none');

  // The open scene list is not covered by it.
  await page.getByRole('button', { name: 'Scenes' }).click();
  const covered = await page.evaluate(
    ([x, y]) => document.elementFromPoint(x!, y!)?.closest('#scene-list') !== null,
    [box.x + box.width / 2, box.y + box.height / 2],
  );
  expect(covered).toBe(true);
});

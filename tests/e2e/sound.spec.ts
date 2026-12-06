import { expect, test } from '@playwright/test';
import { introDone, strongDevice, watchProblems } from './support.ts';

/** Counts the audio contexts the page creates, and reports their state. */
test.beforeEach(async ({ page }) => {
  await strongDevice(page);
  await page.addInitScript(() => {
    const Original = window.AudioContext;
    const created: AudioContext[] = [];
    (window as unknown as { __contexts: AudioContext[] }).__contexts = created;
    window.AudioContext = class extends Original {
      constructor(options?: AudioContextOptions) {
        super(options);
        created.push(this);
      }
    };
  });
});

const contexts = (page: import('@playwright/test').Page) =>
  page.evaluate(() =>
    (window as unknown as { __contexts: AudioContext[] }).__contexts.map(
      (context) => context.state,
    ),
  );

test('is silent until the Sound button is pressed, then plays and stops', async ({
  page,
  baseURL,
  browserName,
}) => {
  // Headless Firefox on a CI runner has no audio device: its context never leaves "suspended".
  // There we check the button and that one context exists; elsewhere we check the real state.
  const playing = browserName === 'firefox' ? 'suspended' : 'running';
  const problems = watchProblems(page, new URL(baseURL!).origin);
  const audioRequests: string[] = [];
  page.on('request', (request) => {
    if (/\.(mp3|ogg|wav|m4a|aac|flac|opus|webm)(\?|$)/i.test(request.url())) {
      audioRequests.push(request.url());
    }
  });
  await page.goto('/');
  await introDone(page);
  await page.waitForLoadState('networkidle');

  const button = page.getByRole('button', { name: 'Sound' });
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(await contexts(page)).toEqual([]);

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => contexts(page)).toEqual([playing]);

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  // The fade takes about 0.7 s; then the context is suspended, not recreated.
  await expect.poll(() => contexts(page)).toEqual(['suspended']);

  await button.click();
  await expect.poll(() => contexts(page)).toEqual([playing]);

  expect(audioRequests).toEqual([]);
  expect(problems).toEqual([]);
});

test('works from the keyboard and leaves a visible focus', async ({ page }) => {
  await page.goto('/');
  await introDone(page);
  const button = page.getByRole('button', { name: 'Sound' });
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Space');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});

test('fits in the bar on a narrow screen', async ({ page }) => {
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('/');
    await introDone(page);
    const report = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll('.site-nav a, .site-nav button')]
        .map((element) => element.getBoundingClientRect())
        .filter((box) => box.width > 0);
      return {
        scrollWidth: document.documentElement.scrollWidth,
        right: Math.max(...boxes.map((box) => box.right)),
        overlaps: boxes.some((a, i) =>
          boxes.some(
            (b, j) =>
              j > i &&
              a.left < b.right - 1 &&
              b.left < a.right - 1 &&
              a.top < b.bottom - 1 &&
              b.top < a.bottom - 1,
          ),
        ),
      };
    });
    expect(report.scrollWidth, `scrollWidth at ${width}`).toBeLessThanOrEqual(width);
    expect(report.right, `right edge at ${width}`).toBeLessThanOrEqual(width);
    expect(report.overlaps, `overlap at ${width}`).toBe(false);
  }
});

import { expect, type Page } from '@playwright/test';

/** Collects everything that must stay empty: console errors, failed and third-party requests. */
export function watchProblems(page: Page, origin: string) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) {
      problems.push(`console ${message.type()}: ${message.text()}`);
    }
  });
  page.on('requestfailed', (request) => problems.push(`failed: ${request.url()}`));
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`${response.status()}: ${response.url()}`);
  });
  page.on('request', (request) => {
    const url = request.url();
    if (!url.startsWith(origin) && !url.startsWith('data:')) problems.push(`external: ${url}`);
  });
  return problems;
}

export const introDone = (page: Page) =>
  expect(page.locator('.hero')).toHaveAttribute('data-intro', 'done', { timeout: 5_000 });

/** Puts a scene at the top of the viewport, under the navigation bar. */
export const scrollToScene = (page: Page, id: string) =>
  page.evaluate((sceneId) => document.getElementById(sceneId)!.scrollIntoView(), id);

/**
 * Lowest contrast between an element's text colour and any pixel behind its box. The text itself
 * is made transparent for the screenshot, so only the background is measured.
 */
export async function worstContrast(page: Page, selector: string): Promise<number> {
  const target = page.locator(selector);
  await target.scrollIntoViewIfNeeded();
  const color = await target.evaluate((element) => getComputedStyle(element).color);
  const shot = await target.screenshot({
    style: '* { color: transparent !important; text-shadow: none !important; }',
  });
  return page.evaluate(
    async ({ base64, textColor }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      const luminance = (r: number, g: number, b: number) => {
        const channel = (value: number) => {
          const v = value / 255;
          return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const [tr = 0, tg = 0, tb = 0] = textColor.match(/[\d.]+/g)!.map(Number);
      const text = luminance(tr, tg, tb);
      let worst = Infinity;
      for (let i = 0; i < data.length; i += 4 * 3) {
        const back = luminance(data[i]!, data[i + 1]!, data[i + 2]!);
        const ratio = (Math.max(text, back) + 0.05) / (Math.min(text, back) + 0.05);
        if (ratio < worst) worst = ratio;
      }
      return worst;
    },
    { base64: shot.toString('base64'), textColor: color },
  );
}

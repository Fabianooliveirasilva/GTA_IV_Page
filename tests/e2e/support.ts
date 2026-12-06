import { expect, type Page } from '@playwright/test';

/**
 * Firefox's own advice, not defects of the page. Each pattern is exact on purpose: on a desktop
 * viewport only the mobile preload may be ignored, and only YouTube's two iframe features.
 */
const BROWSER_NOTICES = [
  /Preload of \/media\/\S+\/hero\.art\.mobile-.* was ignored due to .*non-matching “media” attribute/,
  /This site appears to use a scroll-linked positioning effect/,
  /Permissions Policy: Skipping unsupported feature name “(autoplay|encrypted-media)”/,
];

/** Collects everything that must stay empty: console errors, failed and third-party requests. */
export function watchProblems(page: Page, origin: string) {
  const problems: string[] = [];
  page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`));
  page.on('console', (message) => {
    const notice = BROWSER_NOTICES.some((pattern) => pattern.test(message.text()));
    if (['error', 'warning'].includes(message.type()) && !notice) {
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

/** Screenshots are stored in git, so official artwork must never be on the page that is shot. */
export const usesPlaceholderMedia = (page: Page) =>
  expect
    .poll(() =>
      page.locator('section.hero img').evaluate((img: HTMLImageElement) => img.currentSrc),
    )
    .toContain('/media/placeholder/');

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
  // A constructed sheet: the content security policy rightly blocks an injected <style>, which is
  // what Playwright's `style` screenshot option adds.
  const shot = await page
    .evaluate(() => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync('* { color: transparent !important; text-shadow: none !important; }');
      document.adoptedStyleSheets = [sheet];
    })
    .then(() => target.screenshot());
  await page.evaluate(() => {
    document.adoptedStyleSheets = [];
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

/** Scrolls so that a pinned scene's scrub is at `progress` (0–1) and waits until it has caught up. */
export async function scrollWrapperTo(page: Page, selector: string, progress: number) {
  await page.evaluate(
    ({ query, value }) => {
      const wrapper = document.querySelector<HTMLElement>(query)!;
      const top = wrapper.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + value * (wrapper.offsetHeight - window.innerHeight));
    },
    { query: selector, value: progress },
  );
  await settled(page);
}

export const scrollArrivalTo = (page: Page, progress: number) =>
  scrollWrapperTo(page, '.arrival', progress);

/** Waits until nothing in the arrival is moving any more (the scrub is smoothed). */
export async function settled(
  page: Page,
  selectors: readonly string[] = [
    '.hero__zoom',
    '.hero',
    '.hero__art',
    '.descent__copy',
    '.descent__skyline',
    '.descent__sunset',
    '.character__portrait',
    '.character__name',
    '.character__bio',
    '.leonida__cell',
    '.leonida__image',
    '.leonida__names li',
    '.leonida__night',
    '.nightlife__layer',
    '.nightlife__glow',
    '#nightlife-heading',
    '.vehicles__track',
    '.vehicle__caption',
    '.trailer__poster',
    '.finale__frame',
  ],
) {
  const snapshot = () =>
    page.evaluate(
      (list) =>
        list
          .flatMap((selector) => [...document.querySelectorAll(selector)])
          .map((element) => {
            const style = getComputedStyle(element);
            return `${style.transform}|${style.opacity}|${style.clipPath}`;
          })
          .join(';'),
      selectors,
    );
  let previous = '';
  await expect
    .poll(
      async () => {
        const current = await snapshot();
        const still = current === previous;
        previous = current;
        await page.waitForTimeout(150);
        // Time alone proves nothing: on a slow runner no frame may be drawn in 150 ms, and two
        // samples then match in the middle of a scrub. Let the animation ticker run in between.
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        return still;
      },
      { timeout: 8_000 },
    )
    .toBe(true);
}

/** Keeps the weak-device hint out of tests that measure or photograph the navigation. */
export const strongDevice = (page: Page) =>
  page.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 8 });
  });

/** Colours (r, g, b) of the page's pixels at the given viewport points. */
export async function pixelsAt(page: Page, points: readonly (readonly [number, number])[]) {
  const shot = await page.screenshot();
  return page.evaluate(
    async ({ base64, at }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const scale = image.width / window.innerWidth;
      return at.map(([x = 0, y = 0]) => [
        ...context
          .getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1)
          .data.slice(0, 3),
      ]);
    },
    { base64: shot.toString('base64'), at: points.map(([x, y]) => [x, y]) },
  );
}

/** Centres a scene in the viewport (its top when it is no taller than the screen). */
export const scrollToSceneCentre = (page: Page, id: string) =>
  page.evaluate((sceneId) => {
    const element = document.getElementById(sceneId)!;
    const top = element.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + Math.max(element.offsetHeight - window.innerHeight, 0) / 2);
  }, id);

/** Everything the scenes animate. */
export const ANIMATED = [
  '.hero__zoom',
  '.hero',
  '.hero__art',
  '.hero__copy',
  '.hero__cue-slot',
  '.descent__copy',
  '#descent-heading',
  '.descent__copy p',
  '.descent__skyline',
  '.descent__sunset',
  '.character__portrait',
  '.character__name',
  '.character__bio',
  '.leonida__cell',
  '.leonida__image',
  '.leonida__names li',
  '.leonida__night',
  '.nightlife__layer',
  '.nightlife__glow',
  '#nightlife-heading',
  '.vehicles__track',
  '.vehicle__caption',
  '.trailer__poster',
  '.finale__frame',
] as const;

/** The animated properties of every animated element, rounded so float noise cannot differ. */
export const animatedState = (page: Page) =>
  page.evaluate(
    (selectors) =>
      selectors
        .flatMap((selector) => [...document.querySelectorAll(selector)])
        .map((element) => {
          const style = getComputedStyle(element);
          return [style.transform, style.opacity, style.clipPath, style.visibility]
            .join('|')
            .replace(/-?\d+\.\d+/g, (value) => Number(value).toFixed(2))
            .replace('matrix(1, 0, 0, 1, 0, 0)', 'none');
        })
        .join('\n'),
    ANIMATED,
  );

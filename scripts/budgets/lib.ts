/** Size budgets of docs/performance/PERFORMANCE_PLAN.md, measured on a build directory. */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

export interface Measurements {
  initialJs: number;
  totalJs: number;
  css: number;
  fonts: number;
  fontPreloads: number;
  heroDesktop: number;
  heroMobile: number;
  largestImage: { file: string; bytes: number };
}

/** 1 KB = 1000 bytes, as Vite reports sizes. */
const MAX = {
  initialJs: 135_000,
  totalJs: 180_000,
  css: 25_000,
  fonts: 130_000,
  heroDesktop: 220_000,
  heroMobile: 120_000,
  largestImage: 350_000,
} as const;
export const FONT_PRELOADS = 2;
const HERO_WIDTH = 2560;

export function initialAssets(html: string) {
  const tags = [...html.matchAll(/<(script|link)\b[^>]*>/g)].map(([tag, name]) => {
    const attribute = (key: string) => new RegExp(`\\s${key}="([^"]*)"`).exec(tag)?.[1];
    return {
      name,
      rel: attribute('rel'),
      as: attribute('as'),
      url: attribute('src') ?? attribute('href'),
    };
  });
  const urls = (wanted: (tag: (typeof tags)[number]) => boolean) =>
    tags.filter(wanted).flatMap((tag) => (tag.url ? [tag.url] : []));

  return {
    scripts: urls((tag) => tag.name === 'script' || tag.rel === 'modulepreload'),
    styles: urls((tag) => tag.rel === 'stylesheet'),
    fontPreloads: urls((tag) => tag.rel === 'preload' && tag.as === 'font'),
  };
}

const NAMES: Record<keyof typeof MAX, string> = {
  initialJs: 'initial JS',
  totalJs: 'total JS',
  css: 'CSS',
  fonts: 'fonts',
  heroDesktop: 'hero image (desktop)',
  heroMobile: 'hero image (mobile)',
  largestImage: 'largest image',
};

export const kb = (bytes: number) => `${(bytes / 1000).toFixed(2)} KB`;

/** One line per budget item: its value, its limit and whether it holds. */
export function budgetReport(m: Measurements) {
  const sizes = (Object.keys(MAX) as (keyof typeof MAX)[]).map((key) => {
    const bytes = key === 'largestImage' ? m.largestImage.bytes : m[key];
    const detail = key === 'largestImage' ? ` (${m.largestImage.file})` : '';
    return {
      ok: bytes <= MAX[key],
      line: `${NAMES[key]}: ${kb(bytes)} of ${kb(MAX[key])}${detail}`,
    };
  });
  return [
    ...sizes,
    {
      ok: m.fontPreloads === FONT_PRELOADS,
      line: `font preloads: ${m.fontPreloads}, expected ${FONT_PRELOADS}`,
    },
  ];
}

export function checkBudgets(m: Measurements): string[] {
  return budgetReport(m)
    .filter((item) => !item.ok)
    .map((item) => item.line);
}

export async function measureDist(dist: string): Promise<Measurements> {
  const html = initialAssets(await readFile(join(dist, 'index.html'), 'utf8'));
  const files = (await readdir(dist, { recursive: true })).map((file) =>
    file.replaceAll('\\', '/'),
  );

  const gzipped = async (list: readonly string[]) => {
    let total = 0;
    for (const file of list) total += gzipSync(await readFile(join(dist, file))).length;
    return total;
  };
  const sized = async (pattern: RegExp) =>
    Promise.all(
      files
        .filter((file) => pattern.test(file))
        .map(async (file) => ({ file, bytes: (await stat(join(dist, file))).size })),
    );
  const largest = (list: readonly { file: string; bytes: number }[], what: string) => {
    const [first] = [...list].sort((a, b) => b.bytes - a.bytes);
    if (!first) throw new Error(`No ${what} found in ${dist}`);
    return first;
  };

  const fonts = await sized(/\.woff2?$/);
  return {
    initialJs: await gzipped(html.scripts.map((url) => url.replace(/^\//, ''))),
    totalJs: await gzipped(files.filter((file) => file.endsWith('.js'))),
    css: await gzipped(files.filter((file) => file.endsWith('.css'))),
    fonts: fonts.reduce((total, font) => total + font.bytes, 0),
    fontPreloads: html.fontPreloads.length,
    // The budget is defined for 2560w: a wider variant is only fetched by larger screens.
    heroDesktop: largest(
      (await sized(/\/hero\.art-\d+\.[^/]*avif$/)).filter(
        ({ file }) => Number(/-(\d+)\./.exec(file)![1]) <= HERO_WIDTH,
      ),
      'desktop hero',
    ).bytes,
    heroMobile: largest(await sized(/\/hero\.art\.mobile-\d+\.[^/]*avif$/), 'mobile hero').bytes,
    largestImage: largest(await sized(/^media\/.*\.(avif|webp|jpg)$/), 'image'),
  };
}

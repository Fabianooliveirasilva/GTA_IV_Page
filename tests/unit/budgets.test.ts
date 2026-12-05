// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkBudgets,
  initialAssets,
  measureDist,
  type Measurements,
} from '../../scripts/budgets/lib.ts';

const AT_LIMITS: Measurements = {
  initialJs: 135_000,
  totalJs: 180_000,
  css: 25_000,
  fonts: 130_000,
  fontPreloads: 2,
  heroDesktop: 220_000,
  heroMobile: 120_000,
  largestImage: { file: 'a.avif', bytes: 350_000 },
};

describe('initialAssets', () => {
  it('counts as initial only what the HTML asks for', () => {
    const html = `<script type="module" crossorigin src="/assets/index-a.js"></script>
      <link rel="stylesheet" crossorigin href="/assets/index-b.css">
      <link rel="preload" as="image" imagesrcset="/media/x.avif 640w">
      <link rel="preload" as="font" type="font/woff2" href="/assets/f.woff2" crossorigin="">`;
    expect(initialAssets(html)).toEqual({
      scripts: ['/assets/index-a.js'],
      styles: ['/assets/index-b.css'],
      fontPreloads: ['/assets/f.woff2'],
    });
  });
});

describe('checkBudgets', () => {
  it('passes values exactly at the limits', () => {
    expect(checkBudgets(AT_LIMITS)).toEqual([]);
  });

  it('names each item that is over', () => {
    const result = checkBudgets({ ...AT_LIMITS, initialJs: 135_001, fontPreloads: 0 });
    expect(result).toHaveLength(2);
    expect(result[0]).toContain('initial JS');
    expect(result[1]).toContain('font preloads');
  });
});

describe('measureDist', () => {
  let dist = '';
  afterEach(() => rm(dist, { recursive: true, force: true }));

  it('measures a build: gzip for code, bytes for fonts and images', async () => {
    dist = await mkdtemp(join(tmpdir(), 'budgets-'));
    const first = 'a'.repeat(5000);
    const later = 'b'.repeat(3000);
    await mkdir(join(dist, 'assets'));
    await mkdir(join(dist, 'media/set'), { recursive: true });
    const files: Record<string, string> = {
      'index.html': '<script type="module" src="/assets/index.js"></script>',
      'assets/index.js': first,
      'assets/later.js': later,
      'assets/index.css': first,
      'assets/face.woff2': 'f'.repeat(100),
      'media/set/hero.art-640.1.avif': 'h'.repeat(10),
      'media/set/hero.art-2560.2.avif': 'h'.repeat(40),
      'media/set/hero.art.mobile-960.3.avif': 'h'.repeat(20),
      'media/set/other-640.4.jpg': 'o'.repeat(90),
    };
    for (const [name, content] of Object.entries(files)) {
      await writeFile(join(dist, name), content);
    }

    expect(await measureDist(dist)).toEqual({
      initialJs: gzipSync(first).length,
      totalJs: gzipSync(first).length + gzipSync(later).length,
      css: gzipSync(first).length,
      fonts: 100,
      fontPreloads: 0,
      heroDesktop: 40,
      heroMobile: 20,
      largestImage: { file: 'media/set/other-640.4.jpg', bytes: 90 },
    });
  });

  it('measures the desktop hero at 2560w when a wider file exists', async () => {
    dist = await mkdtemp(join(tmpdir(), 'budgets-'));
    await mkdir(join(dist, 'media/official'), { recursive: true });
    await writeFile(join(dist, 'index.html'), '');
    await writeFile(join(dist, 'media/official/hero.art-2560.a.avif'), 'h'.repeat(40));
    await writeFile(join(dist, 'media/official/hero.art-3200.b.avif'), 'h'.repeat(90));
    await writeFile(join(dist, 'media/official/hero.art.mobile-960.c.avif'), 'h'.repeat(20));

    const measured = await measureDist(dist);
    expect(measured.heroDesktop).toBe(40);
    // The wider file is still held to the limit for any single image.
    expect(measured.largestImage.bytes).toBe(90);
  });
});

// @vitest-environment node
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { placeholderSource } from '../../scripts/make-placeholders.mjs';
import { buildMedia, type BuildOptions } from '../../scripts/media/pipeline.ts';
import { pruneMediaDir } from '../../scripts/media/prune.ts';

let root: string;

beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'media-'));
});
afterEach(async () => {
  await rm(root, { recursive: true, force: true });
});

function options(overrides: Partial<BuildOptions> = {}): BuildOptions {
  return {
    set: 'placeholder',
    config: {
      'hero.art': { aspect: [16, 9], mobileAspect: [3, 4], focal: [0.5, 0.5], alt: 'Hero art' },
    },
    sourceDir: join(root, 'source'),
    outDir: join(root, 'out'),
    manifestPath: join(root, 'media.generated.ts'),
    generateSource: () => placeholderSource(0, 800, 450),
    effort: 0,
    ...overrides,
  };
}

describe('buildMedia', () => {
  it('writes avif, webp and jpg variants without upscaling', async () => {
    const manifest = await buildMedia(options());
    const entry = manifest['hero.art']!;

    expect([entry.w, entry.h]).toEqual([800, 450]);
    expect(entry.sources.avif).toMatch(/ 640w, .* 800w$/);
    expect(entry.sources.webp).not.toContain('960w');
    expect(entry.src).toMatch(/^\/media\/placeholder\/hero\.art-800\.[0-9a-f]{8}\.jpg$/);
    const largest = join(root, 'out', entry.src.split('/').pop()!);
    expect((await sharp(largest).metadata()).width).toBe(800);
    expect(entry.lqip).toMatch(/^data:image\/webp;base64,/);
    expect(entry.alt).toBe('Hero art');
  });

  it('emits an art-directed mobile crop', async () => {
    const entry = (await buildMedia(options()))['hero.art']!;
    expect(entry.mobile).toBeDefined();
    expect(entry.mobile!.w / entry.mobile!.h).toBeCloseTo(3 / 4, 1);
  });

  it('stops the webp and jpg fallbacks at 1920w, where AVIF goes on', async () => {
    const wide = options({ generateSource: () => placeholderSource(0, 2560, 1440) });
    const entry = (await buildMedia(wide))['hero.art']!;
    expect(entry.sources.avif).toMatch(/ 2560w$/);
    expect(entry.sources.webp).toMatch(/ 1920w$/);
    expect(entry.sources.jpg).toMatch(/ 1920w$/);
    expect(entry.src).toContain('hero.art-1920.');
    expect(entry.w).toBe(2560);
  });

  it('caps the mobile crop apart from the desktop one, with its own AVIF quality', async () => {
    const sized = async (mobileQuality?: number) => {
      const entry = (
        await buildMedia(
          options({
            config: {
              'hero.art': {
                aspect: [16, 9],
                mobileAspect: [3, 4],
                mobileMaxWidth: 640,
                ...(mobileQuality === undefined ? {} : { mobileQuality }),
                focal: [0.5, 0.5],
                alt: 'Hero art',
              },
            },
            generateSource: () => placeholderSource(0, 1600, 1200),
          }),
        )
      )['hero.art']!;
      const url = entry.mobile!.sources.avif.split(' ')[0]!;
      return { entry, bytes: (await stat(join(root, 'out', url.split('/').pop()!))).size };
    };
    const usual = await sized();
    const lighter = await sized(10);
    expect(usual.entry.mobile!.w).toBe(640);
    expect(usual.entry.w).toBe(1600);
    expect(lighter.bytes).toBeLessThan(usual.bytes);
  });

  it('writes a typed manifest module', async () => {
    await buildMedia(options());
    const source = await readFile(join(root, 'media.generated.ts'), 'utf8');
    expect(source).toContain("import type { MediaManifest } from './media.types.ts';");
    expect(source).toContain('export const MEDIA');
    expect(source).toContain('"hero.art"');
  });

  it('skips unchanged outputs and restores a deleted one', async () => {
    await buildMedia(options());
    const files = await readdir(join(root, 'out'));
    const [kept, deleted] = [join(root, 'out', files[0]!), join(root, 'out', files[1]!)];
    const before = (await stat(kept)).mtimeMs;
    await rm(deleted);

    await buildMedia(options());

    expect((await stat(kept)).mtimeMs).toBe(before);
    expect(existsSync(deleted)).toBe(true);
  });

  it('removes outputs that are no longer referenced', async () => {
    await buildMedia(options());
    const stale = join(root, 'out', 'old-640.deadbeef.jpg');
    await writeFile(stale, 'stale');

    await buildMedia(options());

    expect(existsSync(stale)).toBe(false);
  });

  it('reads real source files and prefers a dedicated mobile file', async () => {
    await mkdir(join(root, 'source'));
    const image = (width: number, height: number) =>
      sharp({ create: { width, height, channels: 3, background: '#123456' } })
        .png()
        .toBuffer();
    await writeFile(join(root, 'source', 'hero.art.png'), await image(700, 400));
    await writeFile(join(root, 'source', 'hero.art.mobile.png'), await image(300, 400));

    const entry = (await buildMedia(options({ set: 'original' })))['hero.art']!;

    expect(entry.w).toBe(700);
    expect(entry.mobile!.w).toBe(300);
    expect(entry.src).toContain('/media/original/');
  });

  it('applies EXIF orientation before cropping, like any image viewer', async () => {
    // Stored 400x200 (left half red, right half blue) with orientation 6: displays as a
    // 200x400 portrait with red on top, which is how cameras and phones save photos.
    const half = await sharp({
      create: { width: 200, height: 200, channels: 3, background: '#ff0000' },
    })
      .png()
      .toBuffer();
    const photo = await sharp({
      create: { width: 400, height: 200, channels: 3, background: '#0000ff' },
    })
      .composite([{ input: half, left: 0, top: 0 }])
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    await mkdir(join(root, 'source'));
    await writeFile(join(root, 'source', 'hero.art.jpg'), photo);
    const config = {
      'hero.art': { aspect: [1, 1], mobileAspect: [1, 2], focal: [0.5, 0], alt: 'a' },
    } as const;

    const entry = (await buildMedia(options({ set: 'original', config })))['hero.art']!;

    // Mean colour of a horizontal band: [red, blue].
    const band = async (image: string | Buffer, position: 'top' | 'bottom') => {
      const { width, height } = await sharp(image).metadata();
      const region = await sharp(image)
        .extract({
          left: 0,
          top: position === 'top' ? 0 : height - Math.ceil(height / 4),
          width,
          height: Math.ceil(height / 4),
        })
        .toBuffer();
      const { channels } = await sharp(region).stats();
      return [Math.round(channels[0]!.mean / 255), Math.round(channels[2]!.mean / 255)];
    };
    const file = (url: string) => join(root, 'out', url.split('/').pop()!);

    // A square crop focused on the top of the portrait is entirely red.
    expect([entry.w, entry.h]).toEqual([200, 200]);
    expect(await band(file(entry.src), 'top')).toEqual([1, 0]);
    expect(await band(file(entry.src), 'bottom')).toEqual([1, 0]);
    // The full portrait crop keeps red on top and blue below.
    expect([entry.mobile!.w, entry.mobile!.h]).toEqual([200, 400]);
    expect(await band(file(entry.mobile!.src), 'top')).toEqual([1, 0]);
    expect(await band(file(entry.mobile!.src), 'bottom')).toEqual([0, 1]);
    // The inline preview is cropped the same way.
    const preview = Buffer.from(entry.lqip.split(',')[1]!, 'base64');
    expect(await band(preview, 'bottom')).toEqual([1, 0]);
  });

  it('names every missing source for a non-placeholder set', async () => {
    const config = {
      'hero.art': { aspect: [16, 9], focal: [0.5, 0.5], alt: 'a' },
      'night.l1': { aspect: [16, 9], focal: [0.5, 0.5], alt: 'b' },
    } as const;
    await expect(buildMedia(options({ set: 'official', config }))).rejects.toThrow(
      /hero\.art, night\.l1/,
    );
  });
});

describe('pruneMediaDir', () => {
  it('removes other media sets from a build output', async () => {
    for (const set of ['official', 'placeholder']) {
      await mkdir(join(root, set), { recursive: true });
      await writeFile(join(root, set, 'x.jpg'), set);
    }

    await pruneMediaDir(root, 'placeholder');

    expect(await readdir(root)).toEqual(['placeholder']);
  });

  it('does nothing when the directory does not exist', async () => {
    await expect(pruneMediaDir(join(root, 'nope'), 'placeholder')).resolves.toBeUndefined();
  });
});

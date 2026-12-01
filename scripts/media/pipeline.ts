import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type {
  MediaEntry,
  MediaKey,
  MediaSetName,
  MediaVariant,
} from '../../src/config/media.types.ts';
import {
  cropRect,
  findMissingSources,
  pickWidths,
  sourcePattern,
  type Point,
  type Ratio,
} from './lib.ts';

export interface MediaSpec {
  aspect: Ratio;
  mobileAspect?: Ratio;
  /** Point of interest (0–1) preserved by crops. */
  focal: Point;
  /** Caps the largest variant, e.g. images shown inside letter masks. */
  maxWidth?: number;
  alt: string;
}

export type MediaConfig = Partial<Record<MediaKey, MediaSpec>>;

export interface BuildOptions {
  set: MediaSetName;
  config: MediaConfig;
  sourceDir: string;
  outDir: string;
  manifestPath: string;
  /** Used instead of files when `set` is `placeholder`. */
  generateSource: (key: MediaKey, index: number, aspect: Ratio) => Buffer;
  /** AVIF effort (0–9). */
  effort: number;
}

const FORMATS = ['avif', 'webp', 'jpg'] as const;
const QUALITY = { avif: 50, webp: 72, jpg: 78 } as const;

interface VariantInput {
  key: MediaKey;
  name: string;
  source: Buffer;
  aspect: Ratio;
  spec: MediaSpec;
  options: BuildOptions;
  produced: Set<string>;
}

/** Dimensions as a viewer shows the image, i.e. after applying its EXIF orientation. */
async function displaySize(source: Buffer) {
  return (await sharp(source).metadata()).autoOrient;
}

async function buildVariant(input: VariantInput): Promise<MediaVariant> {
  const { source, aspect, spec, options, produced, name } = input;
  const size = await displaySize(source);
  const crop = cropRect(size.width, size.height, aspect, spec.focal);
  const widths = pickWidths(crop.width, spec.maxWidth);
  const heightFor = (width: number) => Math.round((width * crop.height) / crop.width);
  const sources = { avif: '', webp: '', jpg: '' };
  let src = '';

  for (const format of FORMATS) {
    const set: string[] = [];
    for (const width of widths) {
      const settings = {
        orient: 'exif',
        crop,
        width,
        format,
        quality: QUALITY[format],
        effort: options.effort,
      };
      const hash = createHash('sha256')
        .update(source)
        .update(JSON.stringify(settings))
        .digest('hex')
        .slice(0, 8);
      const file = `${name}-${width}.${hash}.${format}`;
      const target = join(options.outDir, file);
      produced.add(file);

      if (!existsSync(target)) {
        const image = sharp(source).autoOrient().extract(crop).resize(width, heightFor(width));
        const encoded =
          format === 'avif'
            ? image.avif({ quality: QUALITY.avif, effort: options.effort })
            : format === 'webp'
              ? image.webp({ quality: QUALITY.webp })
              : image.jpeg({ quality: QUALITY.jpg, mozjpeg: true, progressive: true });
        // Write then rename, so an interrupted run never leaves a truncated file under a final name.
        await encoded.toFile(`${target}.tmp`);
        await rename(`${target}.tmp`, target);
      }

      const url = `/media/${options.set}/${file}`;
      set.push(`${url} ${width}w`);
      if (format === 'jpg') src = url;
    }
    sources[format] = set.join(', ');
  }

  const w = widths[widths.length - 1]!;
  return { w, h: heightFor(w), src, sources };
}

async function placeholderPreview(source: Buffer, aspect: Ratio, focal: Point): Promise<string> {
  const size = await displaySize(source);
  const preview = await sharp(source)
    .autoOrient()
    .extract(cropRect(size.width, size.height, aspect, focal))
    .resize(24)
    .webp({ quality: 40 })
    .toBuffer();
  return `data:image/webp;base64,${preview.toString('base64')}`;
}

async function listSources(options: BuildOptions, keys: MediaKey[]): Promise<string[]> {
  if (options.set === 'placeholder') return [];
  const files = existsSync(options.sourceDir) ? await readdir(options.sourceDir) : [];
  const missing = findMissingSources(keys, files);
  if (missing.length > 0) {
    throw new Error(
      `Missing source images for the "${options.set}" set in ${options.sourceDir}: ${missing.join(', ')}`,
    );
  }
  return files;
}

export async function buildMedia(
  options: BuildOptions,
): Promise<Partial<Record<MediaKey, MediaEntry>>> {
  const keys = Object.keys(options.config) as MediaKey[];
  const files = await listSources(options, keys);
  await mkdir(options.outDir, { recursive: true });

  const produced = new Set<string>();
  const manifest: Partial<Record<MediaKey, MediaEntry>> = {};

  const load = async (name: string): Promise<Buffer | undefined> => {
    const file = files.find((candidate) => sourcePattern(name).test(candidate));
    return file ? readFile(join(options.sourceDir, file)) : undefined;
  };

  for (const [index, key] of keys.entries()) {
    const spec = options.config[key]!;
    const isPlaceholder = options.set === 'placeholder';
    const source = isPlaceholder
      ? options.generateSource(key, index, spec.aspect)
      : (await load(key))!;
    const shared = { key, spec, options, produced };

    const desktop = await buildVariant({ ...shared, name: key, source, aspect: spec.aspect });
    const entry: MediaEntry = {
      ...desktop,
      alt: spec.alt,
      lqip: await placeholderPreview(source, spec.aspect, spec.focal),
    };

    if (spec.mobileAspect) {
      const mobileSource = isPlaceholder
        ? options.generateSource(key, index, spec.mobileAspect)
        : ((await load(`${key}.mobile`)) ?? source);
      entry.mobile = await buildVariant({
        ...shared,
        name: `${key}.mobile`,
        source: mobileSource,
        aspect: spec.mobileAspect,
      });
    }
    manifest[key] = entry;
  }

  for (const file of await readdir(options.outDir)) {
    if (!produced.has(file)) await rm(join(options.outDir, file), { force: true });
  }
  await writeManifest(options.manifestPath, manifest);
  return manifest;
}

async function writeManifest(path: string, manifest: object): Promise<void> {
  const content =
    '// Generated by scripts/optimize-images.mjs. Do not edit.\n' +
    "import type { MediaManifest } from './media.types.ts';\n\n" +
    `export const MEDIA: MediaManifest = ${JSON.stringify(manifest, null, 2)};\n`;
  // Rewrite only on change, to avoid needless dev-server reloads.
  const current = existsSync(path) ? await readFile(path, 'utf8') : '';
  if (current !== content) await writeFile(path, content);
}

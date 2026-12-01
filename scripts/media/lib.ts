import type { MediaSetName } from '../../src/config/media.types.ts';

const MEDIA_SETS: readonly MediaSetName[] = ['official', 'original', 'placeholder'];

export const TARGET_WIDTHS = [640, 960, 1280, 1920, 2560, 3200] as const;

export type Ratio = readonly [number, number];
export type Point = readonly [number, number];

/** `--set` wins over `MEDIA_SET`; anything unknown is an error, never a fallback. */
export function resolveMediaSet(
  argv: readonly string[],
  env: Readonly<Record<string, string | undefined>>,
): MediaSetName {
  if (env['VITE_MEDIA_SET'] !== undefined) {
    throw new Error('VITE_MEDIA_SET was renamed to MEDIA_SET. Unset it and use MEDIA_SET.');
  }
  const flag = argv.indexOf('--set');
  const requested = flag >= 0 ? (argv[flag + 1] ?? '') : (env['MEDIA_SET'] ?? 'placeholder');
  const match = MEDIA_SETS.find((set) => set === requested);
  if (!match) {
    throw new Error(`Unknown media set "${requested}". Use one of: ${MEDIA_SETS.join(', ')}.`);
  }
  return match;
}

export function pickWidths(sourceWidth: number, maxWidth?: number): number[] {
  const largestTarget = TARGET_WIDTHS[TARGET_WIDTHS.length - 1]!;
  const limit = Math.min(sourceWidth, maxWidth ?? largestTarget, largestTarget);
  return [...TARGET_WIDTHS.filter((width) => width < limit), limit];
}

/** Largest crop of the given ratio, centred on the focal point (0–1) and kept inside the image. */
export function cropRect(width: number, height: number, ratio: Ratio, focal: Point) {
  const target = ratio[0] / ratio[1];
  const wider = width / height > target;
  const cropWidth = wider ? Math.round(height * target) : width;
  const cropHeight = wider ? height : Math.round(width / target);
  const place = (centre: number, size: number, max: number) =>
    Math.min(Math.max(Math.round(centre - size / 2), 0), max - size);
  return {
    left: place(focal[0] * width, cropWidth, width),
    top: place(focal[1] * height, cropHeight, height),
    width: cropWidth,
    height: cropHeight,
  };
}

export function sourcePattern(name: string): RegExp {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`^${escaped}\\.(jpe?g|png)$`, 'i');
}

export function findMissingSources(
  keys: readonly string[],
  fileNames: readonly string[],
): string[] {
  return keys.filter((key) => !fileNames.some((file) => sourcePattern(key).test(file)));
}

export function foreignMediaEntries(entries: readonly string[], active: MediaSetName): string[] {
  return entries.filter((entry) => entry !== active);
}

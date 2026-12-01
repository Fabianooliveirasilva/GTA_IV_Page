import { lerpColor } from '../utils/color.ts';
import { contrastRatio } from '../utils/contrast.ts';

/** Text colours; values mirror --color-midnight and --color-sand. */
export const INK_DARK = '#0b1433';
export const INK_LIGHT = '#fbf1ec';

export interface SkyStop {
  /** Scroll position (px) at which the sky is exactly this colour. */
  at: number;
  color: string;
}

const strongest = (inks: readonly [string, string], sky: string): string =>
  contrastRatio(inks[0], sky) >= contrastRatio(inks[1], sky) ? inks[0] : inks[1];

/**
 * The brand ink that reads best on this sky. Mid-tone blends between day and night defeat both
 * brand inks, so those fall back to black or white, one of which always reaches 4.5:1.
 */
export function inkFor(sky: string): string {
  const brand = strongest([INK_DARK, INK_LIGHT], sky);
  return contrastRatio(brand, sky) >= 4.5 ? brand : strongest(['#000000', '#ffffff'], sky);
}

export function colorAt(position: number, stops: readonly SkyStop[]): string {
  const first = stops[0];
  if (!first) throw new Error('colorAt needs at least one stop');
  let previous = first;
  for (const stop of stops) {
    if (position <= stop.at) {
      const span = stop.at - previous.at;
      return lerpColor(previous.color, stop.color, span > 0 ? (position - previous.at) / span : 1);
    }
    previous = stop;
  }
  return previous.color.toLowerCase();
}

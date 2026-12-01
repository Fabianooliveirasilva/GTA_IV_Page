export const MEDIA_KEYS = [
  'hero.art',
  'descent.city',
  'protag.jason',
  'protag.lucia',
  'leonida.keys',
  'leonida.grassrivers',
  'leonida.portGellhorn',
  'leonida.ambrosia',
  'leonida.kalaga',
  'leonida.vice',
  'night.l1',
  'night.l2',
  'night.l3',
  'veh.cheetah',
  'veh.classic',
  'veh.squalo',
  'veh.enduro',
  'veh.stanier',
  'trailer.poster',
  'finale.art',
] as const;

export type MediaKey = (typeof MEDIA_KEYS)[number];

export type MediaSetName = 'official' | 'original' | 'placeholder';

export interface MediaVariant {
  /** Intrinsic size of the largest variant, for CLS-free layout. */
  w: number;
  h: number;
  /** Fallback `src` (largest JPEG). */
  src: string;
  /** `srcset` strings per format. */
  sources: { avif: string; webp: string; jpg: string };
}

export interface MediaEntry extends MediaVariant {
  alt: string;
  /** Tiny inline preview used as a CSS background. */
  lqip: string;
  /** Art-directed crop for narrow screens. */
  mobile?: MediaVariant;
}

export type MediaManifest = Readonly<Record<MediaKey, MediaEntry>>;

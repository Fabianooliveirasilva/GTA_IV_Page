// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { preloadTags } from '../../scripts/media/preload-plugin.ts';
import type { MediaEntry } from '../../src/config/media.types.ts';

const variant = (name: string) => ({
  w: 800,
  h: 450,
  src: `/media/x/${name}.jpg`,
  sources: { avif: `/media/x/${name}.avif 800w`, webp: '', jpg: '' },
});
const entry: MediaEntry = { ...variant('desk'), alt: 'a', lqip: 'data:,' };

describe('preloadTags', () => {
  it('preloads the AVIF set of the hero at high priority', () => {
    expect(preloadTags(entry)).toEqual([
      {
        tag: 'link',
        injectTo: 'head',
        attrs: {
          rel: 'preload',
          as: 'image',
          type: 'image/avif',
          fetchpriority: 'high',
          imagesrcset: '/media/x/desk.avif 800w',
          imagesizes: '100vw',
        },
      },
    ]);
  });

  it('splits by the same breakpoint as the picture element when there is a mobile crop', () => {
    const tags = preloadTags({ ...entry, mobile: variant('phone') });
    expect(tags.map((tag) => [tag.attrs?.['media'], tag.attrs?.['imagesrcset']])).toEqual([
      ['not all and (max-width: 767px)', '/media/x/desk.avif 800w'],
      ['(max-width: 767px)', '/media/x/phone.avif 800w'],
    ]);
  });
});

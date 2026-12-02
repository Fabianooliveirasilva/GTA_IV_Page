// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { fontPreloadTags } from '../../scripts/fonts/preload-plugin.ts';

describe('fontPreloadTags', () => {
  it('preloads the display face and the regular serif, nothing else', () => {
    const tags = fontPreloadTags([
      'assets/big-shoulders-display-latin-wght-normal-x.woff2',
      'assets/instrument-serif-latin-400-italic-z.woff2',
      'assets/instrument-serif-latin-400-normal-y.woff2',
      'assets/index-a.js',
    ]);
    expect(tags.map((tag) => tag.attrs?.['href'])).toEqual([
      '/assets/big-shoulders-display-latin-wght-normal-x.woff2',
      '/assets/instrument-serif-latin-400-normal-y.woff2',
    ]);
    for (const tag of tags) {
      expect(tag.attrs).toMatchObject({
        rel: 'preload',
        as: 'font',
        type: 'font/woff2',
        crossorigin: '',
      });
    }
  });

  it('fails the build if a face to preload is missing', () => {
    expect(() => fontPreloadTags([])).toThrow(/big-shoulders/);
  });
});

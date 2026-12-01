import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResponsiveImage } from '../../src/components/ResponsiveImage.tsx';
import { MEDIA } from '../../src/config/media.generated.ts';

const parts = (container: HTMLElement) => ({
  sources: [...container.querySelectorAll('source')],
  img: container.querySelector('img')!,
});

describe('ResponsiveImage', () => {
  it('offers the mobile crop first, then AVIF before WebP, with a JPEG fallback', () => {
    const { sources, img } = parts(
      render(<ResponsiveImage media="hero.art" sizes="100vw" />).container,
    );
    expect(sources.map((s) => [s.getAttribute('media'), s.type])).toEqual([
      ['(max-width: 767px)', 'image/avif'],
      ['(max-width: 767px)', 'image/webp'],
      ['(max-width: 767px)', 'image/jpeg'],
      [null, 'image/avif'],
      [null, 'image/webp'],
    ]);
    expect(img.getAttribute('srcset')).toBe(MEDIA['hero.art'].sources.jpg);
    expect(img.getAttribute('src')).toBe(MEDIA['hero.art'].src);
  });

  it('reserves its space and lazy-loads by default', () => {
    const { img } = parts(render(<ResponsiveImage media="night.l1" sizes="50vw" />).container);
    expect(img).toHaveAttribute('width', String(MEDIA['night.l1'].w));
    expect(img).toHaveAttribute('height', String(MEDIA['night.l1'].h));
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img).toHaveAttribute('sizes', '50vw');
    expect(img).toHaveAccessibleName(MEDIA['night.l1'].alt);
    expect(img.style.backgroundImage).toContain('data:image/webp');
  });

  it('loads a priority image eagerly', () => {
    const { img } = parts(
      render(<ResponsiveImage media="hero.art" sizes="100vw" priority />).container,
    );
    expect(img).toHaveAttribute('fetchpriority', 'high');
    expect(img).not.toHaveAttribute('loading', 'lazy');
  });

  it('hides decorative images from assistive technology', () => {
    const { img } = parts(
      render(<ResponsiveImage media="night.l1" sizes="100vw" decorative />).container,
    );
    expect(img).toHaveAttribute('alt', '');
  });
});

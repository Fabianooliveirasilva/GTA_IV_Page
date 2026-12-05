import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ResponsiveImage } from '../../src/components/ResponsiveImage.tsx';
import { MEDIA } from '../../src/config/media.generated.ts';
import { approach } from '../support/environment.ts';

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

  it('asks for nothing until a deferred image is a screen and a half away', () => {
    const { container } = render(<ResponsiveImage media="leonida.keys" sizes="30vw" defer />);
    const before = parts(container);
    expect(before.sources).toHaveLength(0);
    expect(before.img).not.toHaveAttribute('src');
    expect(before.img).not.toHaveAttribute('srcset');
    // Its place, name and preview are there from the start.
    expect(before.img).toHaveAttribute('width', String(MEDIA['leonida.keys'].w));
    expect(before.img).toHaveAccessibleName(MEDIA['leonida.keys'].alt);
    expect(before.img.style.backgroundImage).toContain('data:image/webp');

    expect(approach(before.img)).toBe(`${window.innerHeight * 1.5}px 0px`);

    const after = parts(container);
    expect(after.sources.map((source) => source.type)).toEqual(['image/avif', 'image/webp']);
    expect(after.img.getAttribute('src')).toBe(MEDIA['leonida.keys'].src);
  });

  it('hides decorative images from assistive technology', () => {
    const { img } = parts(
      render(<ResponsiveImage media="night.l1" sizes="100vw" decorative />).container,
    );
    expect(img).toHaveAttribute('alt', '');
  });
});

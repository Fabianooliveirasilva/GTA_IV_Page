import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { HtmlTagDescriptor, Plugin } from 'vite';
import type { MediaEntry, MediaManifest } from '../../src/config/media.types.ts';

const MOBILE = '(max-width: 767px)';

/** Mirrors the `<picture>` in ResponsiveImage, so the preloaded file is the one displayed. */
export function preloadTags(entry: MediaEntry): HtmlTagDescriptor[] {
  const link = (srcset: string, media?: string): HtmlTagDescriptor => ({
    tag: 'link',
    injectTo: 'head',
    attrs: {
      rel: 'preload',
      as: 'image',
      type: 'image/avif',
      fetchpriority: 'high',
      imagesrcset: srcset,
      imagesizes: '100vw',
      ...(media ? { media } : {}),
    },
  });
  if (!entry.mobile) return [link(entry.sources.avif)];
  return [
    link(entry.sources.avif, `not all and ${MOBILE}`),
    link(entry.mobile.sources.avif, MOBILE),
  ];
}

/** Preloads the hero artwork (the largest contentful paint) from the generated manifest. */
export function heroPreload(): Plugin {
  let manifestPath = '';
  return {
    name: 'hero-preload',
    configResolved(config) {
      manifestPath = resolve(config.root, 'src/config/media.generated.ts');
    },
    async transformIndexHtml() {
      // The query defeats Node's module cache after the manifest is regenerated.
      const url = `${pathToFileURL(manifestPath).href}?t=${Date.now()}`;
      const { MEDIA } = (await import(url)) as { MEDIA: MediaManifest };
      return preloadTags(MEDIA['hero.art']);
    },
  };
}

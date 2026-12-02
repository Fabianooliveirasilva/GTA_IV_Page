import type { HtmlTagDescriptor, Plugin } from 'vite';

/** The two faces on the first screen (ADR-0012): the display face and the regular serif. */
const PRELOADED = ['big-shoulders-display-latin-wght-normal', 'instrument-serif-latin-400-normal'];

export function fontPreloadTags(fileNames: readonly string[]): HtmlTagDescriptor[] {
  return PRELOADED.map((face) => {
    const file = fileNames.find((name) => name.includes(`/${face}-`) && name.endsWith('.woff2'));
    if (!file) throw new Error(`Font to preload not found in the build: ${face}`);
    return {
      tag: 'link',
      injectTo: 'head',
      // Fonts are always fetched in CORS mode; without `crossorigin` the preload is wasted.
      attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: `/${file}`, crossorigin: '' },
    };
  });
}

/** Build only: file names are hashed, so they come from the bundle. */
export function fontPreload(): Plugin {
  return {
    name: 'font-preload',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        return context.bundle ? fontPreloadTags(Object.keys(context.bundle)) : [];
      },
    },
  };
}

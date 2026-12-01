/** Media conditions shared by every scene (docs/animation/ANIMATION_SPECIFICATION.md). */
export const QUERIES = {
  desktop: '(min-width: 1024px) and (prefers-reduced-motion: no-preference)',
  mobile: '(max-width: 1023.98px) and (prefers-reduced-motion: no-preference)',
  /** Too short to hold a scene still without clipping its text. */
  short: '(max-height: 34rem) and (prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

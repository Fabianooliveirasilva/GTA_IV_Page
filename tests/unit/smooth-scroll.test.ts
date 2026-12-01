import { describe, expect, it } from 'vitest';
import { smoothScrollWanted } from '../../src/animation/smoothScroll.ts';

const base = { flag: false, search: '', mode: 'full', finePointerDesktop: true } as const;

describe('smoothScrollWanted', () => {
  it('is off by default', () => {
    expect(smoothScrollWanted(base)).toBe(false);
  });

  it('turns on with the feature flag', () => {
    expect(smoothScrollWanted({ ...base, flag: true })).toBe(true);
  });

  it('turns on with ?smooth=1, for trying it out', () => {
    expect(smoothScrollWanted({ ...base, search: '?smooth=1' })).toBe(true);
    expect(smoothScrollWanted({ ...base, search: '?x=1&smooth=1' })).toBe(true);
  });

  it('ignores any other value of the parameter', () => {
    expect(smoothScrollWanted({ ...base, search: '?smooth=0' })).toBe(false);
    expect(smoothScrollWanted({ ...base, search: '?smooth' })).toBe(false);
  });

  it('never applies in reduced motion, flag or not', () => {
    expect(smoothScrollWanted({ ...base, flag: true, mode: 'reduced' })).toBe(false);
    expect(smoothScrollWanted({ ...base, search: '?smooth=1', mode: 'reduced' })).toBe(false);
  });

  it('only applies to a desktop with a fine pointer', () => {
    expect(smoothScrollWanted({ ...base, flag: true, finePointerDesktop: false })).toBe(false);
  });
});

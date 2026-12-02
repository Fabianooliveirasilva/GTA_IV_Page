import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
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

describe('startSmoothScroll', () => {
  const lenis = { on: vi.fn(), raf: vi.fn(), destroy: vi.fn() };

  beforeEach(() => {
    vi.resetModules();
    Object.values(lenis).forEach((fn) => fn.mockClear());
    vi.doMock('lenis', () => ({
      default: class {
        constructor(readonly options: object) {
          Object.assign(lenis, { options });
        }
        on = lenis.on;
        raf = lenis.raf;
        destroy = lenis.destroy;
      },
    }));
    vi.doMock('lenis/dist/lenis.css', () => ({}));
  });

  afterEach(() => {
    vi.doUnmock('lenis');
    vi.doUnmock('lenis/dist/lenis.css');
  });

  it('drives Lenis from the GSAP ticker, keeps touch native, and stops cleanly', async () => {
    const { startSmoothScroll } = await import('../../src/animation/smoothScroll.ts');
    const { gsap } = await import('../../src/animation/registerPlugins.ts');
    const add = vi.spyOn(gsap.ticker, 'add');
    const remove = vi.spyOn(gsap.ticker, 'remove');
    const lag = vi.spyOn(gsap.ticker, 'lagSmoothing');

    const stop = await startSmoothScroll();

    expect(lenis).toMatchObject({ options: { syncTouch: false, anchors: true, autoRaf: false } });
    expect(lenis.on).toHaveBeenCalledWith('scroll', expect.any(Function));
    expect(lag).toHaveBeenLastCalledWith(0);
    const tick = add.mock.calls.at(-1)![0] as (seconds: number) => void;
    tick(2);
    expect(lenis.raf).toHaveBeenCalledWith(2000);

    stop();
    expect(remove).toHaveBeenCalledWith(tick);
    expect(lenis.destroy).toHaveBeenCalledTimes(1);
    expect(lag).toHaveBeenLastCalledWith(500, 33);
  });
});

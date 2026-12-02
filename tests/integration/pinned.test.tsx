import { render, screen } from '@testing-library/react';
import { gsap } from 'gsap';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { PinnedScene } from '../../src/components/PinnedScene.tsx';
import { scrubTrigger } from '../../src/animation/scrub.ts';
import { useSceneTimeline, type MotionEnv } from '../../src/hooks/useSceneTimeline.ts';
import { setMedia } from '../support/environment.ts';

const envs: MotionEnv[] = [];
const build = (_scope: HTMLElement, env: MotionEnv) => {
  envs.push(env);
  gsap.set(_scope, { x: env.canPin ? 1 : 2 });
};

function Probe() {
  const ref = useRef<HTMLDivElement>(null);
  useSceneTimeline(ref, build);
  return <div ref={ref} />;
}

afterEach(() => {
  envs.length = 0;
  vi.resetModules();
  Reflect.deleteProperty(document, 'fonts');
});

describe('PinnedScene', () => {
  it('renders the marker before the labelled stage', () => {
    const { container } = render(
      <PinnedScene id="protagonists" pin={{ desktop: 120, mobile: 0 }} rest={0.7}>
        <h2 id="protagonists-heading">Jason and Lucia</h2>
      </PinnedScene>,
    );
    const wrapper = container.querySelector<HTMLElement>('.pinned')!;
    const marker = wrapper.querySelector('#protagonists')!;
    const stage = screen.getByRole('region', { name: 'Jason and Lucia' });

    expect(marker.compareDocumentPosition(stage) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(wrapper.style.getPropertyValue('--rest')).toBe('0.7');
    expect(wrapper.style.getPropertyValue('--pin-desktop')).toBe('120');
    expect(wrapper.style.getPropertyValue('--pin-mobile')).toBe('0');
    expect(wrapper.dataset['pinMobile']).toBe('none');
  });
});

describe('motion environment', () => {
  it('tells scenes they cannot pin on short screens', async () => {
    render(
      <MotionProvider>
        <Probe />
      </MotionProvider>,
    );
    expect(envs.at(-1)?.canPin).toBe(true);

    setMedia({ short: true });
    expect(envs.at(-1)?.canPin).toBe(false);

    // GSAP ignores media changes that arrive within 2 ms of the previous one.
    await new Promise((resolve) => setTimeout(resolve, 10));
    setMedia({ short: false });
    expect(envs.at(-1)?.canPin).toBe(true);
  });
});

describe('scrubTrigger', () => {
  it('scrubs over the whole wrapper, smoothed on desktop only', () => {
    const wrapper = document.createElement('div');
    const desktop = scrubTrigger(wrapper, { isDesktop: true, canPin: true });
    const mobile = scrubTrigger(wrapper, { isDesktop: false, canPin: true });
    expect(desktop).toMatchObject({
      trigger: wrapper,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
      invalidateOnRefresh: true,
    });
    expect(mobile.scrub).toBe(true);
  });
});

describe('refreshWhenFontsReady', () => {
  it('refreshes once when fonts are ready', async () => {
    Object.defineProperty(document, 'fonts', {
      value: { ready: Promise.resolve() },
      configurable: true,
    });
    const { ScrollTrigger } = await import('../../src/animation/registerPlugins.ts');
    const refresh = vi.spyOn(ScrollTrigger, 'refresh');
    const { refreshWhenFontsReady } = await import('../../src/animation/refresh.ts');

    refreshWhenFontsReady();
    refreshWhenFontsReady();
    await Promise.resolve();
    await Promise.resolve();

    expect(refresh).toHaveBeenCalledTimes(1);
  });
});

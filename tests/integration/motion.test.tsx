import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { gsap } from 'gsap';
import { useRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useMotion } from '../../src/app/motion-context.ts';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { Nav } from '../../src/components/Nav.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { useSceneTimeline, type MotionEnv } from '../../src/hooks/useSceneTimeline.ts';
import { setMedia } from '../support/environment.ts';

const build = vi.fn((scope: HTMLElement, env: MotionEnv) => {
  gsap.set(scope, { x: env.isDesktop ? 100 : 10 });
});

function Probe() {
  const ref = useRef<HTMLDivElement>(null);
  const { mode, systemReduced, toggleReducedEffects } = useMotion();
  useSceneTimeline(ref, build);
  return (
    <div ref={ref} data-testid="scene">
      <output>{mode}</output>
      <button onClick={toggleReducedEffects} disabled={systemReduced}>
        toggle
      </button>
    </div>
  );
}

const renderProbe = () =>
  render(
    <MotionProvider>
      <Probe />
    </MotionProvider>,
  );
const scene = () => screen.getByTestId('scene');

afterEach(() => {
  build.mockClear();
  vi.restoreAllMocks();
});

describe('motion system', () => {
  it('builds the desktop branch in full motion', () => {
    renderProbe();
    expect(screen.getByRole('status')).toHaveTextContent('full');
    expect(document.documentElement.dataset['motion']).toBe('full');
    expect(scene().style.transform).toContain('100px');
  });

  it('builds the mobile branch on narrow screens and rebuilds on change', () => {
    renderProbe();
    setMedia({ desktop: false });
    expect(scene().style.transform).toContain('10px');
    expect(scene().style.transform).not.toContain('100px');
  });

  it('creates no animation when the system asks for reduced motion', () => {
    setMedia({ reducedMotion: true });
    renderProbe();
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
    expect(build).not.toHaveBeenCalled();
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('reverts the scene when the visitor reduces effects, and remembers it', async () => {
    const view = renderProbe();
    await userEvent.click(screen.getByRole('button'));

    expect(screen.getByRole('status')).toHaveTextContent('reduced');
    expect(scene().style.transform).toBe('');

    view.unmount();
    build.mockClear();
    renderProbe();
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
    expect(build).not.toHaveBeenCalled();
  });

  it('follows the system setting when it changes mid-visit', () => {
    renderProbe();
    setMedia({ reducedMotion: true });
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
    expect(scene().style.transform).toBe('');
  });

  it('still toggles when storage is blocked', async () => {
    const blocked = () => {
      throw new Error('blocked');
    };
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
    renderProbe();
    await userEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('status')).toHaveTextContent('reduced');
  });
});

describe('suggestion for weak devices', () => {
  const HINT = 'Slow device? Try this.';
  const toggle = () => screen.getByRole('button', { name: 'Reduce effects' });
  const renderNav = () =>
    render(
      <MotionProvider>
        <Nav scenes={SCENES} />
      </MotionProvider>,
    );
  const device = (cores: number, memory: number) => {
    vi.spyOn(navigator, 'hardwareConcurrency', 'get').mockReturnValue(cores);
    Object.defineProperty(navigator, 'deviceMemory', { value: memory, configurable: true });
  };

  afterEach(() => {
    Reflect.deleteProperty(navigator, 'deviceMemory');
    window.localStorage.clear();
  });

  it('suggests the toggle without turning effects off', () => {
    device(4, 4);
    renderNav();
    expect(screen.getByText(HINT)).toBeInTheDocument();
    expect(toggle()).toHaveAccessibleDescription(HINT);
    expect(toggle()).toHaveAttribute('aria-pressed', 'false');
    expect(document.documentElement.dataset['motion']).toBe('full');
  });

  it('is silent on a capable device', () => {
    device(8, 8);
    renderNav();
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
    expect(toggle()).not.toHaveAttribute('aria-describedby');
  });

  it('stops once the visitor has chosen, also on the next visit', async () => {
    device(4, 4);
    const view = renderNav();
    await userEvent.click(toggle());
    await userEvent.click(toggle());
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();

    view.unmount();
    renderNav();
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
  });

  it('is silent when the system already asks for reduced motion', () => {
    device(4, 4);
    setMedia({ reducedMotion: true });
    renderNav();
    expect(screen.queryByText(HINT)).not.toBeInTheDocument();
  });
});

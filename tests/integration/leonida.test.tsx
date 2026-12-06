import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { LETTERS, REGIONS } from '../../src/config/regions.ts';
import { SCENES } from '../../src/config/scenes.ts';
import { Leonida } from '../../src/sections/leonida/Leonida.tsx';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

function staticScene() {
  setMedia({ reducedMotion: true });
  const view = render(<App />);
  return { view, scene: screen.getByRole('region', { name: 'Welcome to Leonida' }) };
}

describe('leonida', () => {
  it('spells LEONIDA in seven letters, one region image behind each', () => {
    const { scene } = staticScene();
    const cells = [...scene.querySelectorAll('.leonida__cell')];
    expect(LETTERS).toHaveLength(7);
    expect(cells.map((cell) => cell.querySelector('mask text')?.textContent).join('')).toBe(
      'LEONIDA',
    );
    expect(cells.every((cell) => cell.querySelector('img'))).toBe(true);
  });

  it('names six regions in letter order', () => {
    const { scene } = staticScene();
    expect(REGIONS).toHaveLength(6);
    const names = within(scene)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
    expect(names).toEqual([...REGIONS]);
  });

  it('describes six images and hides the repeated one from assistive technology', () => {
    const { scene } = staticScene();
    const images = [...scene.querySelectorAll('.leonida__cell img')];
    expect(images).toHaveLength(7);
    // Far down the page: none of them is fetched with the first screen.
    expect(images.filter((image) => image.hasAttribute('src'))).toHaveLength(0);
    expect(images.filter((image) => image.getAttribute('alt') === '')).toHaveLength(1);
    expect(within(scene).getAllByRole('img')).toHaveLength(6);
    expect(within(scene).getByRole('heading', { level: 2 })).toHaveTextContent(
      'Welcome to Leonida',
    );
  });

  const renderScene = () =>
    render(
      <MotionProvider>
        <Leonida scene={SCENES[3]!} />
      </MotionProvider>,
    );

  it('creates one trigger on desktop', () => {
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(1);
  });

  it('creates one trigger on mobile', () => {
    setMedia({ desktop: false });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(1);
  });

  it('creates none on screens too short to pin', () => {
    setMedia({ short: true });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });
});

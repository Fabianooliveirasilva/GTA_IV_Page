import { render, screen, within } from '@testing-library/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../../src/app/App.tsx';
import { MotionProvider } from '../../src/app/MotionProvider.tsx';
import { SCENES } from '../../src/config/scenes.ts';
import { VEHICLES } from '../../src/config/vehicles.ts';
import { Vehicles } from '../../src/sections/vehicles/Vehicles.tsx';
import { setMedia } from '../support/environment.ts';

afterEach(() => {
  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
});

const renderScene = () =>
  render(
    <MotionProvider>
      <Vehicles scene={SCENES[5]!} />
    </MotionProvider>,
  );

describe('vehicles', () => {
  it('lists five vehicles, each with its image and caption, without any motion', () => {
    setMedia({ reducedMotion: true });
    render(<App />);
    const scene = within(screen.getByRole('region', { name: 'Vehicles and lifestyle' }));
    expect(scene.getByRole('heading', { level: 2 })).toHaveTextContent('Vehicles and lifestyle');

    const items = scene.getAllByRole('listitem');
    expect(items).toHaveLength(5);
    expect(VEHICLES.map((vehicle) => vehicle.name)).toEqual([
      "'95 Grotti Cheetah",
      'Classic car',
      'Shitzu Squalo',
      'Dinka Enduro',
      "'55 Vapid Stanier",
    ]);
    items.forEach((item, index) => {
      expect(within(item).getByRole('img')).toBeInTheDocument();
      expect(item).toHaveTextContent(VEHICLES[index]!.name);
    });
  });

  it('creates one trigger on desktop', () => {
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(1);
  });

  it('creates none on mobile, where the vehicles are a plain stack', () => {
    setMedia({ desktop: false });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });

  it('creates none on screens too short to pin', () => {
    setMedia({ short: true });
    renderScene();
    expect(ScrollTrigger.getAll()).toHaveLength(0);
  });
});

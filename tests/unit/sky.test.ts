import { describe, expect, it } from 'vitest';
import { colorAt, inkFor, INK_DARK, INK_LIGHT } from '../../src/animation/sky.ts';
import { SCENES } from '../../src/config/scenes.ts';
import { contrastRatio } from '../../src/utils/contrast.ts';
import { lerpColor } from '../../src/utils/color.ts';

describe('contrastRatio', () => {
  it('measures the WCAG extremes', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#777777')).toBe(1);
  });
  it('does not depend on argument order', () => {
    expect(contrastRatio('#0b1433', '#fbf1ec')).toBe(contrastRatio('#fbf1ec', '#0b1433'));
  });
});

describe('inkFor', () => {
  it('uses dark ink on day skies and light ink on night skies', () => {
    expect(inkFor('#1e9fc2')).toBe(INK_DARK);
    expect(inkFor('#ff9a4d')).toBe(INK_DARK);
    expect(inkFor('#5a2e6e')).toBe(INK_LIGHT);
    expect(inkFor('#0b1433')).toBe(INK_LIGHT);
  });
  it('keeps body text readable on every scene sky', () => {
    for (const scene of SCENES) {
      expect(contrastRatio(inkFor(scene.sky), scene.sky), scene.id).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('keeps body text readable while the sky blends, wherever the visitor stops', () => {
    SCENES.slice(1).forEach((scene, i) => {
      for (let step = 0; step <= 500; step += 1) {
        const sky = lerpColor(SCENES[i]!.sky, scene.sky, step / 500);
        expect(contrastRatio(inkFor(sky), sky), `${scene.id} ${sky}`).toBeGreaterThanOrEqual(4.5);
      }
    });
  });
});

describe('colorAt', () => {
  const stops = [
    { at: 100, color: '#000000' },
    { at: 200, color: '#ffffff' },
    { at: 400, color: '#000000' },
  ];
  it('holds the first and last colour outside the stops', () => {
    expect(colorAt(0, stops)).toBe('#000000');
    expect(colorAt(900, stops)).toBe('#000000');
  });
  it('blends between the surrounding stops', () => {
    expect(colorAt(150, stops)).toBe('#808080');
    expect(colorAt(200, stops)).toBe('#ffffff');
    expect(colorAt(300, stops)).toBe('#808080');
  });
  it('rejects an empty stop list', () => {
    expect(() => colorAt(0, [])).toThrow(/stop/);
  });
});

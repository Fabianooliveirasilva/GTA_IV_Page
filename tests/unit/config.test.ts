import { describe, expect, it } from 'vitest';
import { FEATURES } from '../../src/config/features.ts';
import { LINKS } from '../../src/config/links.ts';
import { SCENES } from '../../src/config/scenes.ts';

describe('SCENES', () => {
  it('lists the eight scenes in narrative order', () => {
    expect(SCENES.map((scene) => scene.id)).toEqual([
      'hero',
      'descent',
      'protagonists',
      'leonida',
      'nightlife',
      'vehicles',
      'trailer',
      'finale',
    ]);
  });

  it('follows one day in Leonida from afternoon to dawn', () => {
    expect(SCENES.map((scene) => scene.time)).toEqual([
      '16:00',
      '17:30',
      '18:45',
      '19:15',
      '23:00',
      '00:30',
      '01:00',
      '05:50',
    ]);
  });

  it('gives every scene a unique navigation label and a heading', () => {
    const labels = SCENES.map((scene) => scene.navLabel);
    expect(new Set(labels).size).toBe(SCENES.length);
    for (const scene of SCENES) expect(scene.heading.length).toBeGreaterThan(0);
  });
});

describe('LINKS', () => {
  it('only points at official Rockstar destinations over https', () => {
    for (const link of Object.values(LINKS)) {
      const url = new URL(link.href);
      expect(url.protocol).toBe('https:');
      expect(['www.rockstargames.com', 'www.youtube.com']).toContain(url.hostname);
    }
  });
});

describe('FEATURES', () => {
  it('keeps smooth scrolling off until the Sprint 3 evaluation (ADR-0003)', () => {
    expect(FEATURES.smoothScroll).toBe(false);
  });
});

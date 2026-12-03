// @vitest-environment node
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MEDIA } from '../../src/config/media.generated.ts';
import { MEDIA_KEYS } from '../../src/config/media.types.ts';

const publicDir = resolve(import.meta.dirname, '../../public');

describe('generated media manifest', () => {
  it('covers exactly the declared media keys', () => {
    expect(Object.keys(MEDIA).sort()).toEqual([...MEDIA_KEYS].sort());
  });

  it('describes every entry with size, alt text, preview and all formats', () => {
    for (const key of MEDIA_KEYS) {
      const entry = MEDIA[key];
      expect(entry.w, key).toBeGreaterThan(0);
      expect(entry.h, key).toBeGreaterThan(0);
      expect(entry.alt.length, key).toBeGreaterThan(0);
      expect(entry.lqip, key).toMatch(/^data:image\/webp;base64,/);
      for (const srcset of Object.values(entry.sources)) expect(srcset, key).toMatch(/ \d+w/);
    }
  });

  it('crops the nightlife layers for portrait screens', () => {
    for (const key of ['night.l1', 'night.l2', 'night.l3'] as const) {
      const mobile = MEDIA[key].mobile;
      expect(mobile, key).toBeDefined();
      expect(mobile!.h / mobile!.w, key).toBeCloseTo(2, 1);
    }
  });

  it('references only files that exist on disk', () => {
    for (const key of MEDIA_KEYS) {
      const entry = MEDIA[key];
      for (const variant of [entry, entry.mobile]) {
        if (!variant) continue;
        for (const srcset of Object.values(variant.sources)) {
          for (const candidate of srcset.split(', ')) {
            const url = candidate.slice(0, candidate.lastIndexOf(' '));
            expect(existsSync(join(publicDir, url)), url).toBe(true);
          }
        }
      }
    }
  });
});

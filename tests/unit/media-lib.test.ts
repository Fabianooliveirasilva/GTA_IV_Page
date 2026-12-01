// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  cropRect,
  findMissingSources,
  foreignMediaEntries,
  pickWidths,
  resolveMediaSet,
} from '../../scripts/media/lib.ts';

describe('resolveMediaSet', () => {
  it('defaults to the placeholder set', () => {
    expect(resolveMediaSet([], {})).toBe('placeholder');
  });
  it('reads MEDIA_SET', () => {
    expect(resolveMediaSet([], { MEDIA_SET: 'original' })).toBe('original');
  });
  it('rejects the old VITE_MEDIA_SET name instead of ignoring it', () => {
    expect(() => resolveMediaSet([], { VITE_MEDIA_SET: 'original' })).toThrow(
      /VITE_MEDIA_SET.*MEDIA_SET/,
    );
  });
  it('lets --set override the environment', () => {
    expect(resolveMediaSet(['--set', 'official'], { MEDIA_SET: 'original' })).toBe('official');
  });
  it('fails loudly on a typo instead of falling back', () => {
    expect(() => resolveMediaSet([], { MEDIA_SET: 'oficial' })).toThrow(/oficial/);
    expect(() => resolveMediaSet(['--set'], {})).toThrow(/media set/i);
    expect(() => resolveMediaSet([], { MEDIA_SET: '' })).toThrow(/media set/i);
  });
});

describe('pickWidths', () => {
  it('uses every target width for a large source', () => {
    expect(pickWidths(4000)).toEqual([640, 960, 1280, 1920, 2560, 3200]);
  });
  it('never upscales and keeps the native width as the largest variant', () => {
    expect(pickWidths(1500)).toEqual([640, 960, 1280, 1500]);
    expect(pickWidths(400)).toEqual([400]);
  });
  it('respects a per-image maximum width', () => {
    expect(pickWidths(4000, 1280)).toEqual([640, 960, 1280]);
  });
});

describe('cropRect', () => {
  it('crops the sides around the focal point', () => {
    expect(cropRect(2000, 1000, [1, 1], [0.5, 0.5])).toEqual({
      left: 500,
      top: 0,
      width: 1000,
      height: 1000,
    });
  });
  it('crops top and bottom for a wider target', () => {
    expect(cropRect(1000, 1000, [2, 1], [0.5, 0.5])).toEqual({
      left: 0,
      top: 250,
      width: 1000,
      height: 500,
    });
  });
  it('stays inside the image when the focal point is on an edge', () => {
    expect(cropRect(2000, 1000, [1, 1], [1, 0]).left).toBe(1000);
    expect(cropRect(2000, 1000, [1, 1], [0, 0]).left).toBe(0);
  });
});

describe('findMissingSources', () => {
  it('names every key without a source file', () => {
    expect(findMissingSources(['hero.art', 'night.l1', 'night.l2'], ['night.l1.png'])).toEqual([
      'hero.art',
      'night.l2',
    ]);
  });
  it('accepts jpg, jpeg and png but not a mobile-only file', () => {
    expect(
      findMissingSources(['a', 'b', 'c', 'd'], ['a.jpg', 'b.JPEG', 'c.png', 'd.mobile.jpg']),
    ).toEqual(['d']);
  });
});

describe('foreignMediaEntries', () => {
  it('lists everything that does not belong to the active set', () => {
    expect(foreignMediaEntries(['official', 'placeholder', 'stray'], 'placeholder')).toEqual([
      'official',
      'stray',
    ]);
  });
});

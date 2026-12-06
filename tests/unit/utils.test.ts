import { describe, expect, it } from 'vitest';
import { lerpColor } from '../../src/utils/color.ts';
import { isWeakDevice } from '../../src/utils/device.ts';
import { clamp, mapRange } from '../../src/utils/math.ts';

describe('clamp', () => {
  it('keeps values inside the range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
  });
  it('limits values outside the range', () => {
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe('mapRange', () => {
  it('maps a value between ranges', () => {
    expect(mapRange(5, 0, 10, 100, 200)).toBe(150);
  });
  it('supports descending output ranges', () => {
    expect(mapRange(0.25, 0, 1, 100, 0)).toBe(75);
  });
  it('clamps input outside the source range', () => {
    expect(mapRange(20, 0, 10, 100, 200)).toBe(200);
    expect(mapRange(-20, 0, 10, 100, 200)).toBe(100);
  });
  it('returns outMin for a zero-width input range instead of NaN', () => {
    expect(mapRange(3, 3, 3, 100, 200)).toBe(100);
  });
});

describe('lerpColor', () => {
  it('returns the endpoints at 0 and 1', () => {
    expect(lerpColor('#1E9FC2', '#FF9A4D', 0)).toBe('#1e9fc2');
    expect(lerpColor('#1E9FC2', '#FF9A4D', 1)).toBe('#ff9a4d');
  });
  it('interpolates each channel', () => {
    expect(lerpColor('#000000', '#ff8000', 0.5)).toBe('#804000');
  });
  it('clamps t', () => {
    expect(lerpColor('#000000', '#ffffff', 2)).toBe('#ffffff');
  });
  it('rejects colours that are not #rrggbb', () => {
    expect(() => lerpColor('red', '#ffffff', 0.5)).toThrow(/#rrggbb/);
    expect(() => lerpColor('#ffffff', '#fff', 0.5)).toThrow(/#rrggbb/);
  });
});

describe('isWeakDevice', () => {
  it('needs few cores and little memory together', () => {
    expect(isWeakDevice({ hardwareConcurrency: 4, deviceMemory: 4 })).toBe(true);
  });
  it.each([
    [8, 4],
    [4, 8],
    [4, undefined],
    [undefined, 4],
  ])('says nothing for %s cores and %s GB', (hardwareConcurrency, deviceMemory) => {
    expect(
      isWeakDevice({
        ...(hardwareConcurrency === undefined ? {} : { hardwareConcurrency }),
        ...(deviceMemory === undefined ? {} : { deviceMemory }),
      }),
    ).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { skyStyle } from '../../src/components/skyStyle.ts';

describe('skyStyle', () => {
  it('gives a scene its sky and the ink that reads on it', () => {
    expect(skyStyle('#0b1433')).toEqual({ '--scene-sky': '#0b1433', '--scene-ink': '#fbf1ec' });
    expect(skyStyle('#ff7a93')).toEqual({ '--scene-sky': '#ff7a93', '--scene-ink': '#0b1433' });
  });
});

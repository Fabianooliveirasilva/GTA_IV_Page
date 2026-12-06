import { describe, expect, it } from 'vitest';
import { BPM, LOOP_BEATS, SCORE, type Voice } from '../../src/audio/score.ts';

const at = (voice: Voice, from: number, to: number) =>
  SCORE.filter((event) => event.voice === voice && event.beat >= from && event.beat < to);

describe('score', () => {
  it('is one 8-bar loop at 90 BPM', () => {
    expect(BPM).toBe(90);
    expect(LOOP_BEATS).toBe(32);
    expect((LOOP_BEATS * 60) / BPM).toBeCloseTo(21.33, 2);
  });

  it('keeps every event inside the loop with sane values', () => {
    for (const event of SCORE) {
      expect(event.beat).toBeGreaterThanOrEqual(0);
      expect(event.beat).toBeLessThan(LOOP_BEATS);
      expect(event.length).toBeGreaterThan(0);
      expect(event.gain).toBeGreaterThan(0);
      expect(event.gain).toBeLessThanOrEqual(1);
      expect(Number.isFinite(event.freq)).toBe(true);
    }
  });

  it('is sorted by beat', () => {
    const beats = SCORE.map((event) => event.beat);
    expect(beats).toEqual([...beats].sort((a, b) => a - b));
  });

  it('opens on A minor', () => {
    const first = at('pad', 0, 1)
      .map((event) => event.freq)
      .sort((a, b) => a - b);
    [220, 261.63, 329.63].forEach((hz, index) => expect(first[index]).toBeCloseTo(hz, 0));
  });

  it('moves through A minor, F, C, G every 8 beats', () => {
    const roots = [0, 8, 16, 24].map((beat) =>
      Math.min(...at('pad', beat, beat + 1).map((e) => e.freq)),
    );
    // A3, F3, C4, G3
    [220, 174.61, 261.63, 196].forEach((hz, index) => expect(roots[index]).toBeCloseTo(hz, 0));
  });

  it('keeps the drums on the grid', () => {
    for (let bar = 0; bar < 8; bar += 1) {
      const start = bar * 4;
      expect(at('kick', start, start + 4).map((e) => e.beat - start)).toEqual([0, 2]);
      expect(at('snare', start, start + 4).map((e) => e.beat - start)).toEqual([1, 3]);
      expect(at('hat', start, start + 4).map((e) => e.beat - start)).toEqual([0.5, 1.5, 2.5, 3.5]);
    }
  });

  it('plays a bass and an arpeggio throughout', () => {
    for (let bar = 0; bar < 8; bar += 1) {
      expect(at('bass', bar * 4, bar * 4 + 4).length).toBeGreaterThan(0);
      expect(at('arp', bar * 4, bar * 4 + 4).length).toBeGreaterThan(0);
    }
  });
});

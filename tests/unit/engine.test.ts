// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createEngine } from '../../src/audio/engine.ts';
import { asContext, FakeAudioContext } from '../support/audio.ts';

/** Moves the clock the way a running AudioContext would, one scheduler tick at a time. */
function play(context: FakeAudioContext, seconds: number) {
  for (let elapsed = 0; elapsed < seconds; elapsed += 0.25) {
    context.currentTime += 0.25;
    vi.advanceTimersByTime(250);
  }
}

const master = (context: FakeAudioContext) => context.gains[0]!.gain;
const kicks = (context: FakeAudioContext) => context.oscillators.filter((o) => o.type === 'sine');

describe('engine', () => {
  let context: FakeAudioContext;
  beforeEach(() => {
    vi.useFakeTimers();
    context = new FakeAudioContext();
  });
  afterEach(() => vi.useRealTimers());

  it('stays silent and schedules nothing until it is made audible', () => {
    createEngine(asContext(context));
    play(context, 2);
    expect(context.oscillators).toHaveLength(0);
    expect(context.resume).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('fades in to a moderate level and schedules ahead of the clock', () => {
    createEngine(asContext(context)).setAudible(true);
    expect(context.resume).toHaveBeenCalledTimes(1);
    const [kind, level, time] = master(context).calls.at(-1)!;
    expect(kind).toBe('ramp');
    expect(level).toBeGreaterThan(0);
    expect(level).toBeLessThanOrEqual(0.4);
    expect(time).toBeCloseTo(1, 1);
    expect(context.oscillators.length).toBeGreaterThan(0);
    for (const oscillator of context.oscillators) {
      expect(oscillator.startedAt!).toBeGreaterThanOrEqual(context.currentTime);
    }
  });

  it('never schedules a note in the past', () => {
    createEngine(asContext(context)).setAudible(true);
    play(context, 30);
    expect(context.oscillators.length).toBeGreaterThan(100);
    for (const oscillator of context.oscillators) {
      expect(oscillator.startedAt!).toBeGreaterThanOrEqual(oscillator.calledAt);
    }
  });

  it('wraps from the last beat to the next loop without a gap', () => {
    createEngine(asContext(context)).setAudible(true);
    play(context, 24);
    const starts = kicks(context).map((o) => o.startedAt!);
    expect(starts.length).toBeGreaterThan(16);
    starts.slice(1).forEach((time, index) => expect(time - starts[index]!).toBeCloseTo(4 / 3, 5));
  });

  it('fades out, then suspends and stops its timer', () => {
    const engine = createEngine(asContext(context));
    engine.setAudible(true);
    engine.setAudible(false);
    expect(master(context).calls.at(-1)![1]).toBe(0);
    expect(context.suspend).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1500);
    expect(context.suspend).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not suspend if it was made audible again during the fade', () => {
    const engine = createEngine(asContext(context));
    engine.setAudible(true);
    engine.setAudible(false);
    vi.advanceTimersByTime(200);
    engine.setAudible(true);
    vi.advanceTimersByTime(3000);
    expect(context.suspend).not.toHaveBeenCalled();
  });

  it('resumes where it left off', () => {
    const engine = createEngine(asContext(context));
    engine.setAudible(true);
    engine.setAudible(false);
    vi.advanceTimersByTime(1500);
    engine.setAudible(true);
    expect(context.resume).toHaveBeenCalledTimes(2);
    expect(master(context).calls.at(-1)![1]).toBeGreaterThan(0);
  });

  it('closes the context and ignores later calls', () => {
    const engine = createEngine(asContext(context));
    engine.setAudible(true);
    engine.close();
    expect(context.close).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    const count = context.oscillators.length;
    engine.setAudible(true);
    play(context, 2);
    expect(context.oscillators).toHaveLength(count);
    expect(context.resume).toHaveBeenCalledTimes(1);
    engine.close();
    expect(context.close).toHaveBeenCalledTimes(1);
  });
});

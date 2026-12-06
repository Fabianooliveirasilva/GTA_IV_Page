/** A recording stand-in for the Web Audio API: jsdom has none. */
import { vi } from 'vitest';

export class FakeParam {
  value = 0;
  calls: [kind: string, value: number, time?: number][] = [];
  setValueAtTime(value: number, time: number) {
    this.value = value;
    this.calls.push(['set', value, time]);
    return this;
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.value = value;
    this.calls.push(['ramp', value, time]);
    return this;
  }
  cancelScheduledValues(time: number) {
    this.calls.push(['cancel', 0, time]);
    return this;
  }
}

class FakeNode {
  connect<T>(target: T): T {
    return target;
  }
  disconnect() {}
}

class FakeGain extends FakeNode {
  gain = new FakeParam();
}

export class FakeOscillator extends FakeNode {
  constructor(private readonly clock: () => number) {
    super();
  }
  type = 'sine';
  /** The context clock at the moment `start` was called. */
  calledAt = 0;
  frequency = new FakeParam();
  detune = new FakeParam();
  startedAt: number | undefined;
  stoppedAt: number | undefined;
  start(time: number) {
    this.startedAt = time;
    this.calledAt = this.clock();
  }
  stop(time: number) {
    this.stoppedAt = time;
  }
}

class FakeFilter extends FakeNode {
  type = 'lowpass';
  frequency = new FakeParam();
  Q = new FakeParam();
}

class FakeDelay extends FakeNode {
  delayTime = new FakeParam();
}

class FakeBufferSource extends FakeNode {
  buffer: unknown = null;
  loop = false;
  startedAt: number | undefined;
  start(time: number) {
    this.startedAt = time;
  }
  stop() {}
}

export class FakeAudioContext {
  static instances: FakeAudioContext[] = [];
  currentTime = 0;
  sampleRate = 44100;
  state: 'running' | 'suspended' | 'closed' = 'suspended';
  destination = new FakeNode();
  gains: FakeGain[] = [];
  oscillators: FakeOscillator[] = [];
  sources: FakeBufferSource[] = [];
  resume = vi.fn(() => {
    this.state = 'running';
    return Promise.resolve();
  });
  suspend = vi.fn(() => {
    this.state = 'suspended';
    return Promise.resolve();
  });
  close = vi.fn(() => {
    this.state = 'closed';
    return Promise.resolve();
  });

  constructor() {
    FakeAudioContext.instances.push(this);
  }
  createGain() {
    const node = new FakeGain();
    this.gains.push(node);
    return node;
  }
  createOscillator() {
    const node = new FakeOscillator(() => this.currentTime);
    this.oscillators.push(node);
    return node;
  }
  createBiquadFilter() {
    return new FakeFilter();
  }
  createDelay() {
    return new FakeDelay();
  }
  createBuffer(_channels: number, length: number) {
    return { getChannelData: () => new Float32Array(length) };
  }
  createBufferSource() {
    const node = new FakeBufferSource();
    this.sources.push(node);
    return node;
  }
}

/** Puts the fake on `window` and returns every context the page creates. */
export function installFakeAudio(): FakeAudioContext[] {
  FakeAudioContext.instances = [];
  Object.defineProperty(window, 'AudioContext', { configurable: true, value: FakeAudioContext });
  return FakeAudioContext.instances;
}

export function removeFakeAudio(): void {
  Reflect.deleteProperty(window, 'AudioContext');
}

export const asContext = (context: FakeAudioContext) => context as unknown as AudioContext;

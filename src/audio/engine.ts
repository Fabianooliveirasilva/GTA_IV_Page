/**
 * Plays the loop from `score.ts` with the Web Audio API. Nothing here touches the page: the
 * caller creates the context (inside a click) and decides when the sound is audible.
 */
import { BPM, LOOP_BEATS, SCORE, type NoteEvent } from './score.ts';

export interface Engine {
  /** Fades the loop in or out; out also suspends the context once the fade is over. */
  setAudible(audible: boolean): void;
  close(): void;
}

const BEAT = 60 / BPM;
const LEVEL = 0.32;
const FADE_IN = 1;
const FADE_OUT = 0.6;
const TICK_MS = 250;
const LOOKAHEAD = 1;
const LEAD = 0.05;

export function createEngine(context: AudioContext): Engine {
  const master = context.createGain();
  master.gain.value = 0;
  const tone = context.createBiquadFilter();
  tone.type = 'lowpass';
  tone.frequency.value = 5200;
  master.connect(tone);
  tone.connect(context.destination);

  // A dotted-eighth echo for the arpeggio.
  const echo = context.createDelay(2);
  echo.delayTime.value = BEAT * 0.75;
  const feedback = context.createGain();
  feedback.gain.value = 0.38;
  const wet = context.createGain();
  wet.gain.value = 0.35;
  echo.connect(feedback);
  feedback.connect(echo);
  echo.connect(wet);
  wet.connect(master);

  // One second of white noise, shared by the snare and the hats.
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let index = 0; index < samples.length; index += 1) samples[index] = Math.random() * 2 - 1;

  let closed = false;
  let audible = false;
  let started = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  let pendingSuspend: ReturnType<typeof setTimeout> | undefined;
  let loopStart = 0;
  let loop = 0;
  let cursor = 0;

  /** gain 0 at `time`, up to `peak` after `attack`, back to 0 at `time + length`. */
  function envelope(
    target: AudioParam,
    time: number,
    length: number,
    peak: number,
    attack: number,
  ) {
    target.setValueAtTime(0, time);
    target.linearRampToValueAtTime(peak, time + Math.min(attack, length / 2));
    target.linearRampToValueAtTime(0, time + length);
  }

  function voiceOut(
    destination: AudioNode,
    peak: number,
    time: number,
    length: number,
    attack: number,
  ) {
    const gain = context.createGain();
    envelope(gain.gain, time, length, peak, attack);
    gain.connect(destination);
    return gain;
  }

  function oscillator(type: OscillatorType, freq: number, time: number, end: number, detune = 0) {
    const node = context.createOscillator();
    node.type = type;
    node.frequency.value = freq;
    node.detune.value = detune;
    node.start(time);
    node.stop(end);
    return node;
  }

  function filter(type: BiquadFilterType, freq: number) {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = freq;
    return node;
  }

  function play(event: NoteEvent, time: number) {
    const length = event.length * BEAT;
    const end = time + length + 0.1;
    switch (event.voice) {
      case 'pad': {
        const low = filter('lowpass', 1100);
        low.connect(voiceOut(master, event.gain, time, length + 0.6, 0.9));
        for (const detune of [-7, 7])
          oscillator('sawtooth', event.freq, time, end + 0.6, detune).connect(low);
        break;
      }
      case 'bass': {
        const low = filter('lowpass', 420);
        low.connect(voiceOut(master, event.gain, time, length, 0.01));
        oscillator('sawtooth', event.freq, time, end).connect(low);
        break;
      }
      case 'arp': {
        const out = voiceOut(master, event.gain, time, length, 0.01);
        out.connect(echo);
        const low = filter('lowpass', 2600);
        low.connect(out);
        oscillator('square', event.freq, time, end).connect(low);
        break;
      }
      case 'kick': {
        const node = oscillator('sine', 120, time, end);
        node.frequency.setValueAtTime(120, time);
        node.frequency.linearRampToValueAtTime(42, time + 0.14);
        node.connect(voiceOut(master, event.gain, time, length, 0.004));
        break;
      }
      case 'snare':
      case 'hat': {
        const source = context.createBufferSource();
        source.buffer = noise;
        source.loop = true;
        const band = event.voice === 'snare' ? filter('bandpass', 1800) : filter('highpass', 7000);
        source.connect(band);
        band.connect(voiceOut(master, event.gain, time, length, 0.002));
        source.start(time);
        source.stop(end);
        break;
      }
    }
  }

  function schedule() {
    if (closed) return;
    const horizon = context.currentTime + LOOKAHEAD;
    for (;;) {
      const event = SCORE[cursor]!;
      const time = loopStart + (loop * LOOP_BEATS + event.beat) * BEAT;
      if (time > horizon) return;
      if (time >= context.currentTime) play(event, time);
      cursor += 1;
      if (cursor === SCORE.length) {
        cursor = 0;
        loop += 1;
      }
    }
  }

  function fadeTo(level: number, seconds: number) {
    const now = context.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(level, now + seconds);
  }

  return {
    setAudible(next) {
      if (closed || next === audible) return;
      audible = next;
      clearTimeout(pendingSuspend);
      if (next) {
        void context.resume();
        if (!started) {
          started = true;
          loopStart = context.currentTime + LEAD;
        }
        fadeTo(LEVEL, FADE_IN);
        schedule();
        timer ??= setInterval(schedule, TICK_MS);
      } else {
        fadeTo(0, FADE_OUT);
        pendingSuspend = setTimeout(
          () => {
            clearInterval(timer);
            timer = undefined;
            void context.suspend();
          },
          FADE_OUT * 1000 + 100,
        );
      }
    },
    close() {
      if (closed) return;
      closed = true;
      clearInterval(timer);
      clearTimeout(pendingSuspend);
      void context.close();
    },
  };
}

/**
 * The background loop, as data: eight bars at 90 BPM in A minor (Am, F, C, G, two bars each).
 * Written for this project; it quotes no existing song. `engine.ts` plays it.
 */
export type Voice = 'pad' | 'bass' | 'arp' | 'kick' | 'snare' | 'hat';

export interface NoteEvent {
  voice: Voice;
  /** Beats from the start of the loop. */
  beat: number;
  /** Beats. */
  length: number;
  /** Hertz; 0 for the drums, which are noise or a pitch drop. */
  freq: number;
  /** 0 to 1, before the master level. */
  gain: number;
}

export const BPM = 90;
export const BEATS_PER_BAR = 4;
export const BARS = 8;
export const LOOP_BEATS = BARS * BEATS_PER_BAR;

const midiToHz = (note: number) => 440 * 2 ** ((note - 69) / 12);

/** MIDI notes of each triad, closest voicing around middle C. Each lasts two bars. */
const CHORDS: readonly (readonly [number, number, number])[] = [
  [57, 60, 64], // A minor: A3 C4 E4
  [53, 57, 60], // F: F3 A3 C4
  [60, 64, 67], // C: C4 E4 G4
  [55, 59, 62], // G: G3 B3 D4
];

/** Where the arpeggio plays inside a bar (beats), and which chord tone it takes. */
const ARP: readonly (readonly [number, 0 | 1 | 2])[] = [
  [0, 0],
  [1.5, 1],
  [2, 2],
  [3, 1],
  [3.5, 2],
];

function build(): NoteEvent[] {
  const events: NoteEvent[] = [];
  const add = (event: NoteEvent) => events.push(event);

  CHORDS.forEach((chord, index) => {
    const start = index * 2 * BEATS_PER_BAR;
    for (const note of chord) {
      add({
        voice: 'pad',
        beat: start,
        length: 2 * BEATS_PER_BAR,
        freq: midiToHz(note),
        gain: 0.22,
      });
    }
    for (let bar = 0; bar < 2; bar += 1) {
      const barStart = start + bar * BEATS_PER_BAR;
      for (let eighth = 0; eighth < 8; eighth += 1) {
        // The bass pulses on every eighth note, one octave below the lowest chord tone.
        add({
          voice: 'bass',
          beat: barStart + eighth / 2,
          length: 0.4,
          freq: midiToHz(chord[0] - 12),
          gain: eighth % 2 ? 0.45 : 0.6,
        });
      }
      for (const [offset, tone] of ARP) {
        add({
          voice: 'arp',
          beat: barStart + offset,
          length: 0.45,
          freq: midiToHz(chord[tone] + 12),
          gain: 0.3,
        });
      }
    }
  });

  for (let bar = 0; bar < BARS; bar += 1) {
    const start = bar * BEATS_PER_BAR;
    for (const offset of [0, 2])
      add({ voice: 'kick', beat: start + offset, length: 0.3, freq: 0, gain: 0.7 });
    for (const offset of [1, 3])
      add({ voice: 'snare', beat: start + offset, length: 0.25, freq: 0, gain: 0.35 });
    for (const offset of [0.5, 1.5, 2.5, 3.5])
      add({ voice: 'hat', beat: start + offset, length: 0.08, freq: 0, gain: 0.2 });
  }

  return events.sort((a, b) => a.beat - b.beat);
}

export const SCORE: readonly NoteEvent[] = build();

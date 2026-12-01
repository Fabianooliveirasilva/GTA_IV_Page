import { clamp } from './math.ts';

const HEX = /^#[0-9a-f]{6}$/i;

function channels(hex: string): [number, number, number] {
  if (!HEX.test(hex)) throw new Error(`Expected a #rrggbb colour, received "${hex}"`);
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

export function lerpColor(from: string, to: string, t: number): string {
  const start = channels(from);
  const end = channels(to);
  const progress = clamp(t, 0, 1);
  const mixed = start.map((value, i) => Math.round(value + (end[i]! - value) * progress));
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

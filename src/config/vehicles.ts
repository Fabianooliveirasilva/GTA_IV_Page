import type { MediaKey } from './media.types.ts';

export interface Vehicle {
  media: MediaKey;
  /** Placeholder names, taken from the manifest; check them against the official media titles. */
  name: string;
}

export const VEHICLES: readonly Vehicle[] = [
  { media: 'veh.cheetah', name: "'95 Grotti Cheetah" },
  { media: 'veh.classic', name: 'Classic car' },
  { media: 'veh.squalo', name: 'Shitzu Squalo' },
  { media: 'veh.enduro', name: 'Dinka Enduro' },
  { media: 'veh.stanier', name: "'55 Vapid Stanier" },
];

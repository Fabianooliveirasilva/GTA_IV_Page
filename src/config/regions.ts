import type { MediaKey } from './media.types.ts';

/** The seven letters of LEONIDA, each a window onto one region (D and A share Vice City). */
export const LETTERS: readonly { letter: string; media: MediaKey }[] = [
  { letter: 'L', media: 'leonida.keys' },
  { letter: 'E', media: 'leonida.grassrivers' },
  { letter: 'O', media: 'leonida.portGellhorn' },
  { letter: 'N', media: 'leonida.ambrosia' },
  { letter: 'I', media: 'leonida.kalaga' },
  { letter: 'D', media: 'leonida.vice' },
  { letter: 'A', media: 'leonida.vice' },
];

/** In letter order; the last one spans D and A. */
export const REGIONS: readonly string[] = [
  'The Keys',
  'Grassrivers',
  'Port Gellhorn',
  'Ambrosia',
  'Mount Kalaga',
  'Vice City',
];

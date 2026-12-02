import type { MediaKey } from './media.types.ts';

export interface Character {
  id: 'jason' | 'lucia';
  name: string;
  /** Paraphrased from Rockstar's character profiles (https://www.rockstargames.com/VI/only-in-leonida). */
  bio: string;
  media: MediaKey;
}

export const CHARACTERS: readonly Character[] = [
  {
    id: 'jason',
    name: 'Jason Duval',
    bio: 'Army veteran, back to working for drug runners in the Keys. He wants an easy life; it keeps getting harder.',
    media: 'protag.jason',
  },
  {
    id: 'lucia',
    name: 'Lucia Caminos',
    bio: 'Her father taught her to fight. Fighting for her family landed her in the Leonida Penitentiary; now she is out, with a plan.',
    media: 'protag.lucia',
  },
];

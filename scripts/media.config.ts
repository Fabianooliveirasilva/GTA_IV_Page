import type { MediaKey } from '../src/config/media.types.ts';
import type { MediaSpec } from './media/pipeline.ts';

const CENTRE = [0.5, 0.5] as const;

const landscape = (alt: string): MediaSpec => ({ aspect: [16, 9], focal: CENTRE, alt });
const portrait = (alt: string): MediaSpec => ({ aspect: [4, 5], focal: [0.5, 0.35], alt });
const vehicle = (alt: string): MediaSpec => ({ aspect: [3, 2], focal: CENTRE, alt });
/** Full-height layers: a phone shows them upright. */
const night = (alt: string): MediaSpec => ({ ...landscape(alt), mobileAspect: [1, 2] });
/** Tall crops shown inside one letter of the LEONIDA postcard. */
const letter = (alt: string): MediaSpec => ({
  aspect: [1, 2],
  focal: CENTRE,
  maxWidth: 1280,
  alt,
});

/** Draft alt text; reviewed against the chosen images when each scene is built. */
export const MEDIA_CONFIG: Record<MediaKey, MediaSpec> = {
  'hero.art': {
    ...landscape('Key art introducing Leonida'),
    mobileAspect: [18, 39],
    // The phone's largest paint, budgeted at 120 KB: official art needs both to stay under it.
    mobileMaxWidth: 1280,
    mobileQuality: 40,
  },
  'descent.city': { ...landscape('The Vice City skyline'), mobileAspect: [3, 4] },
  'protag.jason': portrait('Jason Duval'),
  'protag.lucia': portrait('Lucia Caminos'),
  'leonida.keys': letter('The Leonida Keys'),
  'leonida.grassrivers': letter('The Grassrivers wetlands'),
  'leonida.portGellhorn': letter('Port Gellhorn'),
  'leonida.ambrosia': letter('Ambrosia'),
  'leonida.kalaga': letter('Mount Kalaga National Park'),
  'leonida.vice': letter('Vice City'),
  'night.l1': night('Vice City after dark'),
  'night.l2': night('Neon-lit street in Vice City'),
  'night.l3': night('Vice City nightlife'),
  'veh.cheetah': vehicle("A '95 Grotti Cheetah"),
  'veh.classic': vehicle('A classic car'),
  'veh.squalo': vehicle('A Shitzu Squalo speedboat'),
  'veh.enduro': vehicle('A Dinka Enduro motorcycle'),
  'veh.stanier': vehicle("A '55 Vapid Stanier"),
  'trailer.poster': landscape('Trailer preview'),
  'finale.art': {
    aspect: [21, 9],
    mobileAspect: [4, 5],
    // Its 1920w JPEG fallback passed the limit for any single image.
    mobileMaxWidth: 1280,
    focal: CENTRE,
    alt: 'Closing view of Leonida',
  },
};

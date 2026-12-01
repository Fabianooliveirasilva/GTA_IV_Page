export type SceneId =
  'hero' | 'descent' | 'protagonists' | 'leonida' | 'nightlife' | 'vehicles' | 'trailer' | 'finale';

export interface SceneConfig {
  id: SceneId;
  /** Position on the "one day in Leonida" timeline. */
  time: string;
  navLabel: string;
  heading: string;
}

export const SCENES: readonly SceneConfig[] = [
  { id: 'hero', time: '16:00', navLabel: 'Start', heading: 'Grand Theft Auto VI' },
  { id: 'descent', time: '17:30', navLabel: 'Vice City', heading: 'Vice City, USA.' },
  { id: 'protagonists', time: '18:45', navLabel: 'Jason and Lucia', heading: 'Jason and Lucia' },
  { id: 'leonida', time: '19:15', navLabel: 'Leonida', heading: 'Welcome to Leonida' },
  { id: 'nightlife', time: '23:00', navLabel: 'Nightlife', heading: 'The city never sleeps.' },
  { id: 'vehicles', time: '00:30', navLabel: 'Rides', heading: 'Vehicles and lifestyle' },
  { id: 'trailer', time: '01:00', navLabel: 'Trailer', heading: 'Watch the trailer' },
  { id: 'finale', time: '05:50', navLabel: 'Finale', heading: 'See you in Leonida.' },
];

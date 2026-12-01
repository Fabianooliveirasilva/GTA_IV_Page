export type SceneId =
  'hero' | 'descent' | 'protagonists' | 'leonida' | 'nightlife' | 'vehicles' | 'trailer' | 'finale';

export interface SceneConfig {
  id: SceneId;
  /** Position on the "one day in Leonida" timeline. */
  time: string;
  navLabel: string;
  heading: string;
  /** Background colour at this time of day (docs/design/DESIGN_SYSTEM.md). */
  sky: string;
}

export const SCENES: readonly SceneConfig[] = [
  { id: 'hero', time: '16:00', navLabel: 'Start', heading: 'Grand Theft Auto VI', sky: '#1e9fc2' },
  {
    id: 'descent',
    time: '17:30',
    navLabel: 'Vice City',
    heading: 'Vice City, USA.',
    sky: '#ff9a4d',
  },
  {
    id: 'protagonists',
    time: '18:45',
    navLabel: 'Jason and Lucia',
    heading: 'Jason and Lucia',
    sky: '#ff7a93',
  },
  {
    id: 'leonida',
    time: '19:15',
    navLabel: 'Leonida',
    heading: 'Welcome to Leonida',
    sky: '#5a2e6e',
  },
  {
    id: 'nightlife',
    time: '23:00',
    navLabel: 'Nightlife',
    heading: 'The city never sleeps.',
    sky: '#0b1433',
  },
  {
    id: 'vehicles',
    time: '00:30',
    navLabel: 'Rides',
    heading: 'Vehicles and lifestyle',
    sky: '#0b1433',
  },
  {
    id: 'trailer',
    time: '01:00',
    navLabel: 'Trailer',
    heading: 'Watch the trailer',
    sky: '#1c1a29',
  },
  {
    id: 'finale',
    time: '05:50',
    navLabel: 'Finale',
    heading: 'See you in Leonida.',
    sky: '#0b1433',
  },
];

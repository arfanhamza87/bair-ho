import { BadgeCheck, Clock, HardHat } from 'lucide-react-native';

import type { InfoItem } from './components/InfoTiles';

/** Three short promises on Home. Keep in sync with what the platform actually does. */
export const HOME_HIGHLIGHTS: readonly InfoItem[] = [
  {
    icon: BadgeCheck,
    title: 'Verified bikes and riders',
    description: 'Bike papers are checked before listing, and every rider’s licence is verified.',
  },
  {
    icon: HardHat,
    title: 'Two helmets with every ride',
    description: 'Helmets for rider and passenger are included in every booking.',
  },
  {
    icon: Clock,
    title: 'Rent your way',
    description: 'By the hour, day or month, with doorstep delivery from many owners.',
  },
];

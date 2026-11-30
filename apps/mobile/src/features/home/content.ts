import {
  BadgeCheck,
  Clock,
  HardHat,
  IdCard,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react-native';

import type { InfoItem } from './components/InfoTiles';

/** Product promises shown on Home. Keep in sync with what the platform actually does. */
export const WHY_BAIRHO: readonly InfoItem[] = [
  { icon: BadgeCheck, title: 'Verified bikes', description: 'Bike papers checked before listing.' },
  { icon: Clock, title: 'Flexible time', description: 'Rent by the hour, day or month.' },
  { icon: Truck, title: 'Doorstep delivery', description: 'Many owners deliver to you.' },
  { icon: Wallet, title: 'Clear pricing', description: 'See every price before you book.' },
];

export const SAFETY_ITEMS: readonly InfoItem[] = [
  {
    icon: HardHat,
    title: 'Helmets with every rental',
    description: 'Helmets for both rider and passenger are included in every booking.',
  },
  {
    icon: IdCard,
    title: 'Verified riders',
    description: 'Every renter’s NID and driving licence is verified before they ride.',
  },
  {
    icon: ShieldCheck,
    title: 'Papers checked at handover',
    description: 'Documents are checked in person when the bike is handed over.',
  },
];

/** Quick-search suggestions on Home (popular models in Bangladesh). */
export const QUICK_SEARCHES = ['R15 V4', 'Gixxer SF', 'Pulsar N160', 'Hornet 2.0', 'FZS V3', 'V-Strom'];

import {
  BadgeCheck,
  CircleCheck,
  Gauge,
  Motorbike,
  HandCoins,
  HardHat,
  IdCard,
  Mountain,
  ShieldCheck,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';

export interface OnboardingHighlight {
  icon: LucideIcon;
  label: string;
}

export interface OnboardingSlide {
  id: string;
  overline: string;
  title: string;
  body: string;
  /** Main illustration icon. */
  icon: LucideIcon;
  /** Three short benefit chips shown around the illustration. */
  highlights: [OnboardingHighlight, OnboardingHighlight, OnboardingHighlight];
}

export const ONBOARDING_SLIDES: readonly OnboardingSlide[] = [
  {
    id: 'explore',
    overline: 'Explore',
    title: 'Find Your Perfect Ride',
    body: 'Sports, street and adventure bikes. Choose by category, price and rental duration, and ride the bike that suits your day.',
    icon: Motorbike,
    highlights: [
      { icon: Zap, label: 'Street bikes' },
      { icon: Gauge, label: 'Sport bikes' },
      { icon: Mountain, label: 'Adventure' },
    ],
  },
  {
    id: 'earn',
    overline: 'For owners',
    title: 'Your Bike, Your Earnings',
    body: 'List your motorcycle and earn rental income when you are not riding it. You set the price and approve every booking.',
    icon: HandCoins,
    highlights: [
      { icon: Wallet, label: 'Set your price' },
      { icon: CircleCheck, label: 'Approve requests' },
      { icon: BadgeCheck, label: 'Verified renters' },
    ],
  },
  {
    id: 'safety',
    overline: 'Safety first',
    title: 'Safe Rides, Better Experiences',
    body: 'Every rental includes helmets for rider and passenger, and every renter’s driving licence is verified before they ride.',
    icon: ShieldCheck,
    highlights: [
      { icon: HardHat, label: 'Helmets included' },
      { icon: IdCard, label: 'Licence verified' },
      { icon: Users, label: 'Rider + passenger' },
    ],
  },
];

import {
  BadgeCheck,
  Ban,
  Camera,
  Clock,
  Fuel,
  HardHat,
  IdCard,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';

export interface TermItem {
  icon: LucideIcon;
  text: string;
}

/**
 * DRAFT rental conditions for preview. Final terms (deposit, late fees, fuel and
 * damage policy) are business decisions still open; see docs/ARCHITECTURE.md.
 */
export const RENTAL_CONDITIONS: readonly TermItem[] = [
  { icon: IdCard, text: 'Rider must be 18+ with a valid driving licence and NID verified in the app.' },
  { icon: Wallet, text: 'The refundable security deposit is paid before pickup and returned after the return inspection.' },
  { icon: Fuel, text: 'Return the bike with the same fuel level as at pickup.' },
  { icon: Clock, text: 'Late returns are charged at the hourly rate.' },
  { icon: Ban, text: 'No racing, stunts or commercial ride-sharing with rented bikes.' },
];

/** Safety rules already decided for the platform. */
export const SAFETY_REQUIREMENTS: readonly TermItem[] = [
  { icon: HardHat, text: 'Helmets are mandatory for both rider and passenger, and two are included in every booking.' },
  { icon: BadgeCheck, text: 'Your driving licence is verified before your first ride.' },
  { icon: ShieldCheck, text: 'NID and licence are checked in person at handover.' },
  { icon: Camera, text: 'Photos of the bike are taken at pickup and return to protect both sides.' },
];

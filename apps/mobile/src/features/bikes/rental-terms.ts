import {
  BadgeCheck,
  CalendarX,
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
 * Rental conditions. The deposit rule (50% of the rental total, refundable) is
 * decided, and so is the cancellation rule; late fees, fuel and damage policy are still DRAFT business decisions.
 */
export const RENTAL_CONDITIONS: readonly TermItem[] = [
  { icon: IdCard, text: 'Rider must be 18+ with a valid driving licence and NID verified in the app.' },
  { icon: Wallet, text: 'A refundable security deposit of 50% of the rental total is paid with the booking and returned after the return inspection.' },
  { icon: Fuel, text: 'Return the bike with the same fuel level as at pickup.' },
  { icon: CalendarX, text: 'Free cancellation up to 24 hours before pickup. Within 24 hours, 50% of the charges are refunded. The deposit is always returned.' },
  { icon: Clock, text: 'Late returns are charged at the hourly rate.' },
  { icon: Ban, text: 'No racing, stunts or commercial ride-sharing with rented bikes.' },
];

/** Safety rules already decided for the platform. */
export const SAFETY_REQUIREMENTS: readonly TermItem[] = [
  { icon: HardHat, text: 'Helmets are mandatory for both rider and passenger, and two are included in every booking.' },
  { icon: BadgeCheck, text: 'Your driving licence is verified before your first ride.' },
  { icon: ShieldCheck, text: 'BairHo staff check your NID and licence in person at handover.' },
  { icon: Camera, text: 'Photos of the bike are taken at pickup and return to protect both sides.' },
];

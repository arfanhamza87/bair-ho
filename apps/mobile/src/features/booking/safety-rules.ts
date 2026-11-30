import { Ban, Clock, Gauge, HardHat, IdCard, TrafficCone, TriangleAlert, UserCheck, type LucideIcon } from 'lucide-react-native';

export interface SafetyRule {
  icon: LucideIcon;
  title: string;
  detail: string;
}

/** BairHo safety agreement (owner policy). Every rider must accept before booking. */
export const SAFETY_RULES: readonly SafetyRule[] = [
  { icon: HardHat, title: 'Helmet is mandatory', detail: 'Rider and passenger must both wear the helmets provided at all times.' },
  { icon: IdCard, title: 'Valid driving licence is mandatory', detail: 'You must hold a valid motorcycle driving licence and carry it while riding.' },
  { icon: Gauge, title: 'Maximum speed: 80 km/h', detail: 'BairHo policy limits riding speed to 80 km/h, or lower where the road limit is lower.' },
  { icon: Ban, title: 'No overspeeding', detail: 'Riding above the speed limit is prohibited.' },
  { icon: TriangleAlert, title: 'No reckless riding', detail: 'Stunts, racing, wheelies and dangerous overtaking are prohibited.' },
  { icon: TrafficCone, title: 'Follow traffic laws', detail: 'Obey all traffic signals, signs and Bangladesh road laws.' },
  { icon: UserCheck, title: 'Authorized riders only', detail: 'Only the verified renter may ride the motorcycle.' },
  { icon: Clock, title: 'Return on time', detail: 'Return the bike at the agreed time; late returns are charged.' },
];

import {
  Bike,
  Briefcase,
  CalendarCheck,
  ChartColumn,
  HardHat,
  LayoutDashboard,
  Layers,
  Settings,
  ShieldAlert,
  Star,
  Tags,
  UserRound,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Name of a live count shown as a badge (things waiting for staff). */
  badge?: 'pendingListings' | 'openDisputes';
}

export const NAV_GROUPS: { title: string | null; items: NavItem[] }[] = [
  { title: null, items: [{ href: '/', label: 'Overview', icon: LayoutDashboard }] },
  {
    title: 'People',
    items: [
      { href: '/users', label: 'Users', icon: Users },
      { href: '/owners', label: 'Bike Owners', icon: Briefcase },
      { href: '/renters', label: 'Renters', icon: UserRound },
    ],
  },
  {
    title: 'Fleet',
    items: [
      { href: '/listings', label: 'Motorcycle Listings', icon: Bike, badge: 'pendingListings' },
      { href: '/categories', label: 'Categories', icon: Tags },
      { href: '/models', label: 'Bike Models', icon: Layers },
      { href: '/helmets', label: 'Helmet Management', icon: HardHat },
    ],
  },
  {
    title: 'Operations',
    items: [
      { href: '/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/payments', label: 'Payments', icon: Wallet },
      { href: '/reviews', label: 'Reviews', icon: Star },
      { href: '/disputes', label: 'Disputes', icon: ShieldAlert, badge: 'openDisputes' },
    ],
  },
  {
    title: 'Insights',
    items: [
      { href: '/reports', label: 'Reports', icon: ChartColumn },
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

/** True when `pathname` is this item's page or one of its detail pages. */
export function isActive(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

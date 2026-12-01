import { Ban, Bike, CircleAlert, CircleCheck, CircleX, Clock, Info, type LucideIcon } from 'lucide-react';

export type Tone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'brand';

const tones: Record<Tone, string> = {
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info',
  neutral: 'bg-neutral-soft text-neutral',
  brand: 'bg-brand-soft text-brand-text',
};

export function Badge({ tone = 'neutral', icon: Icon, children }: { tone?: Tone; icon?: LucideIcon; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${tones[tone]}`}>
      {Icon ? <Icon size={12} aria-hidden /> : null}
      {children}
    </span>
  );
}

/** Every status in the admin, with a label and icon so state is never shown by colour alone. */
const STATUS: Record<string, { label: string; tone: Tone; icon: LucideIcon }> = {
  // accounts and verification
  active: { label: 'Active', tone: 'success', icon: CircleCheck },
  suspended: { label: 'Suspended', tone: 'danger', icon: Ban },
  verified: { label: 'Verified', tone: 'success', icon: CircleCheck },
  unverified: { label: 'Not submitted', tone: 'neutral', icon: Info },
  // listings and reviews
  pending: { label: 'Pending', tone: 'warning', icon: Clock },
  approved: { label: 'Approved', tone: 'success', icon: CircleCheck },
  rejected: { label: 'Rejected', tone: 'danger', icon: CircleX },
  published: { label: 'Published', tone: 'success', icon: CircleCheck },
  hidden: { label: 'Hidden', tone: 'neutral', icon: Ban },
  // bookings
  accepted: { label: 'Confirmed', tone: 'info', icon: CircleCheck },
  completed: { label: 'Completed', tone: 'neutral', icon: CircleCheck },
  cancelled: { label: 'Cancelled', tone: 'danger', icon: CircleX },
  expired: { label: 'Expired', tone: 'neutral', icon: Clock },
  // payouts and disputes
  paid: { label: 'Paid', tone: 'success', icon: CircleCheck },
  in_progress: { label: 'This week', tone: 'info', icon: Clock },
  open: { label: 'Open', tone: 'danger', icon: CircleAlert },
  investigating: { label: 'Investigating', tone: 'warning', icon: Clock },
  resolved: { label: 'Resolved', tone: 'success', icon: CircleCheck },
};

/** Booking "active" means the bike is out with the renter, so it reads differently from an active account. */
const CONTEXT_OVERRIDES: Record<string, Record<string, { label: string; tone: Tone; icon: LucideIcon }>> = {
  booking: { active: { label: 'On rental', tone: 'success', icon: Bike }, pending: { label: 'Awaiting owner', tone: 'warning', icon: Clock } },
  verification: { pending: { label: 'In review', tone: 'warning', icon: Clock } },
};

export function StatusBadge({ status, context }: { status: string; context?: 'booking' | 'verification' }) {
  const config = (context && CONTEXT_OVERRIDES[context]?.[status]) ?? STATUS[status] ?? { label: status, tone: 'neutral' as Tone, icon: Info };
  return (
    <Badge tone={config.tone} icon={config.icon}>
      {config.label}
    </Badge>
  );
}

export function statusLabel(status: string, context?: 'booking' | 'verification'): string {
  return ((context && CONTEXT_OVERRIDES[context]?.[status]) ?? STATUS[status])?.label ?? status;
}

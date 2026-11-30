/**
 * Owner-side booking and earnings rules. Owner decisions (2026-12-01):
 * - Booking requests must be accepted by the owner; unanswered requests expire
 *   after OWNER_RULES.responseHours (renter fully refunded).
 * - Late cancellation (within 24 h): BairHo keeps 50% of the charges; the owner
 *   gets 70% of the rental part that was kept (same split as a normal rental).
 * - Owners are paid weekly to bKash for the previous Monday–Sunday.
 */
import { CANCELLATION_POLICY } from './booking';
import { COMMISSION_RATE, ownerPayout, platformCommission } from './pricing';

export const OWNER_RULES = {
  /** Hours an owner has to accept or reject a request before it expires. */
  responseHours: 12,
  /** Payouts are sent on this weekday (1 = Monday) for the previous week. */
  payoutWeekday: 1,
  payoutMethod: 'bKash',
} as const;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export type OwnerDecision = 'accepted' | 'rejected';

export type RequestStatus = 'pending' | 'accepted' | 'active' | 'completed' | 'rejected' | 'expired' | 'cancelled';

export interface RequestTimeline {
  requestedAt: Date;
  pickupAt: Date;
  returnAt: Date;
  decision: OwnerDecision | null;
  /** Set when the renter cancelled. */
  cancelledAt: Date | null;
}

/** Deadline for the owner's answer: 12 h after the request, but never after pickup. */
export function responseDeadline(timeline: Pick<RequestTimeline, 'requestedAt' | 'pickupAt'>): Date {
  return new Date(Math.min(timeline.requestedAt.getTime() + OWNER_RULES.responseHours * HOUR_MS, timeline.pickupAt.getTime()));
}

export function requestStatus(timeline: RequestTimeline, now: Date): RequestStatus {
  if (timeline.cancelledAt) return 'cancelled';
  if (timeline.decision === 'rejected') return 'rejected';
  if (!timeline.decision) return now.getTime() >= responseDeadline(timeline).getTime() ? 'expired' : 'pending';
  if (now.getTime() < timeline.pickupAt.getTime()) return 'accepted';
  if (now.getTime() < timeline.returnAt.getTime()) return 'active';
  return 'completed';
}

/** True when two booking periods overlap. */
export function periodsOverlap(a: { pickupAt: Date; returnAt: Date }, b: { pickupAt: Date; returnAt: Date }): boolean {
  return a.pickupAt.getTime() < b.returnAt.getTime() && b.pickupAt.getTime() < a.returnAt.getTime();
}

/** Rental part BairHo keeps after a late cancellation (the rest is refunded). */
export function keptRentalOnLateCancel(rentalCharge: number): number {
  return rentalCharge - Math.floor(rentalCharge * CANCELLATION_POLICY.lateRefundRate);
}

/** Was the cancellation late (within the full-refund window)? */
export function isLateCancellation(pickupAt: Date, cancelledAt: Date): boolean {
  return pickupAt.getTime() - cancelledAt.getTime() < CANCELLATION_POLICY.fullRefundHours * HOUR_MS;
}

export interface EarningEntry {
  rentalCharge: number;
  outcome: 'completed' | 'late_cancel';
}

export interface EarningsSummary {
  /** Rental value of completed and late-cancelled bookings. */
  gross: number;
  /** Rental refunded to renters on late cancellations (negative or 0). */
  refundAdjustments: number;
  /** BairHo's commission on what was kept (negative or 0). */
  commission: number;
  /** What the owner receives. */
  net: number;
}

/** Owner's share for one entry. */
export function ownerShare(entry: EarningEntry, rate: number = COMMISSION_RATE): number {
  return ownerPayout(entry.outcome === 'completed' ? entry.rentalCharge : keptRentalOnLateCancel(entry.rentalCharge), rate);
}

export function earningsSummary(entries: readonly EarningEntry[], rate: number = COMMISSION_RATE): EarningsSummary {
  let gross = 0;
  let refundAdjustments = 0;
  let commission = 0;
  for (const entry of entries) {
    const kept = entry.outcome === 'completed' ? entry.rentalCharge : keptRentalOnLateCancel(entry.rentalCharge);
    gross += entry.rentalCharge;
    refundAdjustments -= entry.rentalCharge - kept;
    commission -= platformCommission(kept, rate);
  }
  return { gross, refundAdjustments, commission, net: gross + refundAdjustments + commission };
}

export interface Payout {
  /** Monday the earnings week starts (local midnight). */
  weekStart: Date;
  /** Sunday the week ends. */
  weekEnd: Date;
  /** Date the payout is (or will be) sent. */
  payoutDate: Date;
  amount: number;
  rentals: number;
  /** paid: sent on payoutDate; in_progress: the current week, paid next Monday. */
  status: 'paid' | 'in_progress';
}

function mondayOf(date: Date): Date {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const offset = (day.getDay() + 6) % 7; // days since Monday
  return new Date(day.getTime() - offset * DAY_MS);
}

/** Groups earnings (by the day they were earned) into weekly bKash payouts, newest first. */
export function weeklyPayouts(entries: readonly { earnedAt: Date; amount: number }[], now: Date): Payout[] {
  const weeks = new Map<number, Payout>();
  for (const entry of entries) {
    if (entry.earnedAt.getTime() > now.getTime()) continue;
    const weekStart = mondayOf(entry.earnedAt);
    const key = weekStart.getTime();
    const existing = weeks.get(key);
    if (existing) {
      existing.amount += entry.amount;
      existing.rentals += 1;
      continue;
    }
    const weekEnd = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 6);
    const payoutDate = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + 7);
    // The week's payout is sent the Monday after it ends; until then it is still adding up.
    const status: Payout['status'] = now.getTime() < payoutDate.getTime() ? 'in_progress' : 'paid';
    weeks.set(key, { weekStart, weekEnd, payoutDate, amount: entry.amount, rentals: 1, status });
  }
  return [...weeks.values()].sort((a, b) => b.weekStart.getTime() - a.weekStart.getTime());
}

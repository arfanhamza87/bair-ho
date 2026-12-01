/**
 * Admin money figures, calculated from bookings with the shared rules in @bairho/shared
 * (30% commission from the owner, cancellation refunds, weekly bKash payouts).
 * Security deposits are held and returned, so they are never counted as revenue or refunds.
 */
import {
  keptRentalOnLateCancel,
  ownerPayout,
  platformCommission,
  refundForCancellation,
  weeklyPayouts,
  type Payout,
} from '@bairho/shared';

import { monthKey } from './format';
import type { Booking } from './types';

export interface Settlement {
  bookingId: string;
  /** When the money was earned or refunded; null while the booking is upcoming or the bike is still out. */
  settledAt: string | null;
  /** Rental charge BairHo kept (full rental, or the kept half after a late cancellation). */
  rentalValue: number;
  commission: number;
  ownerEarning: number;
  /** BairHo's income: everything kept minus the owner's share (commission, helmets, delivery, service fee). */
  platformRevenue: number;
  /** Charges returned to the renter (deposit excluded). */
  refund: number;
}

const ZERO = { rentalValue: 0, commission: 0, ownerEarning: 0, platformRevenue: 0, refund: 0 };

export function settleBooking(booking: Booking): Settlement {
  const { quote } = booking;
  switch (booking.status) {
    case 'completed': {
      const owner = ownerPayout(quote.rentalCharge);
      return {
        bookingId: booking.id,
        settledAt: booking.returnAt,
        rentalValue: quote.rentalCharge,
        commission: platformCommission(quote.rentalCharge),
        ownerEarning: owner,
        platformRevenue: quote.nonRefundableTotal - owner,
        refund: 0,
      };
    }
    case 'cancelled': {
      const cancelledAt = booking.cancelledAt ?? booking.createdAt;
      const refund = refundForCancellation(quote, new Date(booking.pickupAt), new Date(cancelledAt));
      const keptRental = refund.full ? 0 : keptRentalOnLateCancel(quote.rentalCharge);
      const owner = ownerPayout(keptRental);
      return {
        bookingId: booking.id,
        settledAt: cancelledAt,
        rentalValue: keptRental,
        commission: platformCommission(keptRental),
        ownerEarning: owner,
        platformRevenue: quote.nonRefundableTotal - refund.chargesRefund - owner,
        refund: refund.chargesRefund,
      };
    }
    case 'rejected':
    case 'expired':
      return { bookingId: booking.id, settledAt: booking.createdAt, ...ZERO, refund: quote.nonRefundableTotal };
    // Paid but not earned yet: the money is held until the bike comes back.
    case 'pending':
    case 'accepted':
    case 'active':
      return { bookingId: booking.id, settledAt: null, ...ZERO };
  }
}

export interface FinanceTotals {
  rentalValue: number;
  commission: number;
  ownerEarning: number;
  platformRevenue: number;
  refunds: number;
}

export function financeTotals(bookings: readonly Booking[]): FinanceTotals {
  const totals: FinanceTotals = { rentalValue: 0, commission: 0, ownerEarning: 0, platformRevenue: 0, refunds: 0 };
  for (const booking of bookings) {
    const s = settleBooking(booking);
    totals.rentalValue += s.rentalValue;
    totals.commission += s.commission;
    totals.ownerEarning += s.ownerEarning;
    totals.platformRevenue += s.platformRevenue;
    totals.refunds += s.refund;
  }
  return totals;
}

export interface MonthlyFinance extends FinanceTotals {
  month: string;
}

/** Totals per calendar month (Dhaka time) from `fromMonth` to `toMonth`, oldest first. Empty months are 0. */
export function monthlyFinance(bookings: readonly Booking[], fromMonth: string, toMonth: string): MonthlyFinance[] {
  const months: MonthlyFinance[] = [];
  const [fromYear, fromM] = fromMonth.split('-').map(Number) as [number, number];
  const [toYear, toM] = toMonth.split('-').map(Number) as [number, number];
  for (let y = fromYear, m = fromM; y < toYear || (y === toYear && m <= toM); m === 12 ? ((y += 1), (m = 1)) : (m += 1)) {
    months.push({ month: `${y}-${String(m).padStart(2, '0')}`, rentalValue: 0, commission: 0, ownerEarning: 0, platformRevenue: 0, refunds: 0 });
  }
  const byKey = new Map(months.map((row) => [row.month, row]));
  for (const booking of bookings) {
    const s = settleBooking(booking);
    if (!s.settledAt) continue;
    const row = byKey.get(monthKey(s.settledAt));
    if (!row) continue;
    row.rentalValue += s.rentalValue;
    row.commission += s.commission;
    row.ownerEarning += s.ownerEarning;
    row.platformRevenue += s.platformRevenue;
    row.refunds += s.refund;
  }
  return months;
}

export interface OwnerPayout extends Payout {
  ownerId: string;
}

/** Weekly bKash payouts per owner (shared weeklyPayouts rule), newest week first. */
export function ownerPayouts(bookings: readonly Booking[], now: Date): OwnerPayout[] {
  const entriesByOwner = new Map<string, { earnedAt: Date; amount: number }[]>();
  for (const booking of bookings) {
    const s = settleBooking(booking);
    if (!s.settledAt || s.ownerEarning <= 0) continue;
    const list = entriesByOwner.get(booking.ownerId) ?? [];
    list.push({ earnedAt: new Date(s.settledAt), amount: s.ownerEarning });
    entriesByOwner.set(booking.ownerId, list);
  }
  const rows: OwnerPayout[] = [];
  for (const [ownerId, entries] of entriesByOwner) {
    for (const payout of weeklyPayouts(entries, now)) rows.push({ ...payout, ownerId });
  }
  return rows.sort((a, b) => b.weekStart.getTime() - a.weekStart.getTime() || b.amount - a.amount);
}

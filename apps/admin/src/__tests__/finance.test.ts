import { calculateQuote } from '@bairho/shared';
import { describe, expect, it } from 'vitest';

import { financeTotals, monthlyFinance, ownerPayouts, settleBooking } from '@/lib/finance';
import type { Booking } from '@/lib/types';

const PICKUP = '2026-11-10T10:00:00+06:00';
const RETURN = '2026-11-12T10:00:00+06:00';

/** 2 days at ৳1,000 = ৳2,000 rental; helmets ৳100/day; no delivery; ৳500 service fee; 50% deposit. */
function booking(overrides: Partial<Booking> = {}): Booking {
  const quote = calculateQuote({
    pricing: { hour: 150, day: 1000, month: 20000 },
    period: 'day',
    pickupAt: new Date(PICKUP),
    returnAt: new Date(RETURN),
    helmetDailyTotal: 100,
    delivery: false,
    deliveryFee: 150,
    depositRate: 0.5,
    serviceFee: 500,
  });
  return {
    id: 'bkg-1',
    reference: 'BH-261108-AAAA',
    listingId: 'bk-001',
    renterId: 'ren-001',
    ownerId: 'own-01',
    period: 'day',
    createdAt: '2026-11-08T10:00:00+06:00',
    pickupAt: PICKUP,
    returnAt: RETURN,
    cancelledAt: null,
    status: 'completed',
    delivery: false,
    helmetIds: ['hm-a', 'hm-b'],
    quote,
    paymentMethod: 'bKash',
    ...overrides,
  };
}

describe('settleBooking', () => {
  it('splits a completed trip 70/30 and keeps helmets and service fee for BairHo', () => {
    const s = settleBooking(booking());
    expect(s).toMatchObject({ rentalValue: 2000, commission: 600, ownerEarning: 1400, refund: 0 });
    // Charges 2000 + 200 helmets + 500 fee = 2700; BairHo keeps all but the owner's 1400.
    expect(s.platformRevenue).toBe(1300);
  });

  it('refunds everything on an early cancellation (24 h+ before pickup)', () => {
    const s = settleBooking(booking({ status: 'cancelled', cancelledAt: '2026-11-08T12:00:00+06:00' }));
    expect(s).toMatchObject({ rentalValue: 0, commission: 0, ownerEarning: 0, platformRevenue: 0, refund: 2700 });
  });

  it('keeps half on a late cancellation and gives the owner 70% of the kept rental', () => {
    const s = settleBooking(booking({ status: 'cancelled', cancelledAt: '2026-11-10T06:00:00+06:00' }));
    expect(s.refund).toBe(1350);
    expect(s.rentalValue).toBe(1000);
    expect(s.ownerEarning).toBe(700);
    expect(s.commission).toBe(300);
    expect(s.platformRevenue).toBe(2700 - 1350 - 700);
  });

  it('fully refunds rejected and expired requests', () => {
    for (const status of ['rejected', 'expired'] as const) {
      expect(settleBooking(booking({ status }))).toMatchObject({ refund: 2700, ownerEarning: 0, settledAt: '2026-11-08T10:00:00+06:00' });
    }
  });

  it('settles nothing for upcoming bookings or bikes still out', () => {
    for (const status of ['pending', 'accepted', 'active'] as const) {
      expect(settleBooking(booking({ status }))).toMatchObject({ settledAt: null, rentalValue: 0, ownerEarning: 0, refund: 0 });
    }
  });
});

describe('totals and months', () => {
  const bookings = [
    booking(),
    booking({ id: 'bkg-2', status: 'cancelled', cancelledAt: '2026-11-10T06:00:00+06:00' }),
    booking({ id: 'bkg-3', status: 'rejected', createdAt: '2026-09-02T10:00:00+06:00' }),
  ];

  it('commission plus owner earnings always equals rental value', () => {
    const totals = financeTotals(bookings);
    expect(totals.commission + totals.ownerEarning).toBe(totals.rentalValue);
  });

  it('buckets by month, including empty months, and matches the overall totals', () => {
    const months = monthlyFinance(bookings, '2026-08', '2026-12');
    expect(months.map((m) => m.month)).toEqual(['2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    expect(months[0]?.rentalValue).toBe(0);
    expect(months[1]?.refunds).toBe(2700);
    const totals = financeTotals(bookings);
    expect(months.reduce((sum, m) => sum + m.rentalValue, 0)).toBe(totals.rentalValue);
    expect(months.reduce((sum, m) => sum + m.refunds, 0)).toBe(totals.refunds);
  });

  it('crosses a year boundary', () => {
    expect(monthlyFinance([], '2026-11', '2027-02').map((m) => m.month)).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
  });
});

describe('ownerPayouts', () => {
  it('groups an owner’s earnings into weekly payouts', () => {
    const payouts = ownerPayouts([booking(), booking({ id: 'bkg-2', status: 'cancelled', cancelledAt: '2026-11-10T06:00:00+06:00' })], new Date('2026-12-01T10:00:00+06:00'));
    expect(payouts).toHaveLength(1);
    expect(payouts[0]).toMatchObject({ ownerId: 'own-01', amount: 2100, rentals: 2, status: 'paid' });
  });
});

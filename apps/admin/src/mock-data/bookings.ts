/**
 * DEVELOPMENT-ONLY bookings, generated with a fixed seed so they are identical on
 * every load. Prices come from the real quote rules in @bairho/shared
 * (calculateQuote: rental + 2 helmets + delivery + ৳500 service fee + 50% deposit).
 * A bike never has two overlapping bookings.
 */
import {
  BOOKING_RULES,
  calculateQuote,
  DEPOSIT_RATE,
  generateBookingReference,
  OWNER_RULES,
  periodsOverlap,
  type RentalPeriod,
} from '@bairho/shared';

import { DEMO_NOW } from '@/lib/demo-clock';
import { PLATFORM_FEES } from '@/lib/platform-settings';
import type { Booking, BookingStatus, PaymentMethod } from '@/lib/types';

import { MOCK_HELMETS } from './helmets';
import { MOCK_LISTINGS } from './listings';
import { between, pick, seededRandom } from './random';
import { MOCK_USERS } from './users';

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const START = new Date('2026-06-01T09:00:00+06:00').getTime();
const SERVICE_FEE = PLATFORM_FEES.serviceFee;
const DELIVERY_FEE = PLATFORM_FEES.deliveryFee;

/** Sets a Dhaka-local hour on the day of `time` (Dhaka is UTC+6, no daylight saving). */
function atDhakaHour(time: number, hour: number): number {
  const dhakaMidnight = Math.floor((time + 6 * HOUR) / DAY) * DAY - 6 * HOUR;
  return dhakaMidnight + hour * HOUR;
}

function makeBookings(): Booking[] {
  const random = seededRandom(42);
  const now = DEMO_NOW.getTime();
  const listings = MOCK_LISTINGS.filter((listing) => listing.status === 'approved');
  const renters = MOCK_USERS.filter((user) => user.role === 'renter');
  const taken = new Map<string, { pickupAt: Date; returnAt: Date }[]>();
  const bookings: Booking[] = [];

  const total = 120;
  for (let i = 0; i < total; i++) {
    // More bookings in recent months (the platform is growing). The last few are fresh requests.
    const fresh = i >= total - 4;
    const createdAt = fresh
      ? now - (total - i) * 2.5 * HOUR
      : START + Math.pow(random(), 0.75) * (now - START - DAY);

    const periodRoll = random();
    const period: RentalPeriod = periodRoll < 0.15 ? 'hour' : periodRoll < 0.96 ? 'day' : 'month';
    const pickupAt = atDhakaHour(createdAt + between(random, 1, 4) * DAY, between(random, BOOKING_RULES.openHour + 1, 18));
    const length =
      period === 'hour' ? between(random, 3, 8) * HOUR : period === 'day' ? between(random, 1, 5) * DAY : BOOKING_RULES.monthDays * DAY;
    const slot = { pickupAt: new Date(pickupAt), returnAt: new Date(pickupAt + length) };

    // Pick a bike that is free for this period.
    let listing = pick(random, listings);
    for (let attempt = 0; attempt < 12 && (taken.get(listing.id) ?? []).some((other) => periodsOverlap(other, slot)); attempt++) {
      listing = pick(random, listings);
    }
    if ((taken.get(listing.id) ?? []).some((other) => periodsOverlap(other, slot))) continue;

    const helmets: [string, string] = [pick(random, MOCK_HELMETS).id, pick(random, MOCK_HELMETS).id];
    const helmetDailyTotal = helmets.reduce((sum, id) => sum + (MOCK_HELMETS.find((h) => h.id === id)?.pricePerDay ?? 0), 0);
    const delivery = random() < 0.4;
    const quote = calculateQuote({
      pricing: listing.pricing,
      period,
      pickupAt: slot.pickupAt,
      returnAt: slot.returnAt,
      helmetDailyTotal,
      delivery,
      deliveryFee: DELIVERY_FEE,
      depositRate: DEPOSIT_RATE,
      serviceFee: SERVICE_FEE,
    });

    let status: BookingStatus;
    let cancelledAt: number | null = null;
    const outcome = random();
    if (!fresh && outcome < 0.06) status = 'rejected';
    else if (!fresh && outcome < 0.09) status = 'expired';
    else if (!fresh && outcome < 0.18) {
      status = 'cancelled';
      cancelledAt = Math.min(createdAt + random() * (pickupAt - createdAt), now - HOUR);
    } else if (pickupAt > now) {
      status = now - createdAt < OWNER_RULES.responseHours * HOUR ? 'pending' : 'accepted';
    } else if (slot.returnAt.getTime() > now) status = 'active';
    else status = 'completed';

    if (status !== 'rejected' && status !== 'expired' && status !== 'cancelled') {
      taken.set(listing.id, [...(taken.get(listing.id) ?? []), slot]);
    }

    const created = new Date(createdAt);
    bookings.push({
      id: `bkg-${String(bookings.length + 1).padStart(3, '0')}`,
      reference: generateBookingReference(created, random),
      listingId: listing.id,
      renterId: pick(random, renters).id,
      ownerId: listing.ownerId,
      period,
      createdAt: created.toISOString(),
      pickupAt: slot.pickupAt.toISOString(),
      returnAt: slot.returnAt.toISOString(),
      cancelledAt: cancelledAt === null ? null : new Date(cancelledAt).toISOString(),
      status,
      delivery,
      helmetIds: helmets,
      quote,
      paymentMethod: pick<PaymentMethod>(random, ['bKash', 'bKash', 'bKash', 'Nagad', 'Card']),
    });
  }

  return bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const MOCK_BOOKINGS: Booking[] = makeBookings();

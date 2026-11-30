/**
 * Renter's bookings (frontend preview). Bookings made in the app are saved on the
 * device per account; sample bookings fill the tabs so every state can be seen.
 * Nothing is sent to a server.
 */
import { calculateQuote, type Quote, type RentalPeriod } from '@bairho/shared';

import type { ConfirmedBooking } from '@/features/booking/BookingDraftProvider';
import type { SampleBookingSpec } from '@/mock-data/bookings';
import type { Bike, RentalSettings } from '@/types/bike';
import type { Helmet, HelmetSelection } from '@/types/helmet';

export type BookingTab = 'upcoming' | 'active' | 'completed' | 'cancelled';

export const BOOKING_TABS: { id: BookingTab; label: string }[] = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
];

/** A booking as stored (JSON-friendly: dates are ISO strings). */
export interface StoredBooking {
  id: string;
  reference: string;
  bikeId: string;
  period: RentalPeriod;
  pickupAt: string;
  returnAt: string;
  delivery: boolean;
  deliveryAddress: string;
  helmets: HelmetSelection[];
  quote: Quote;
  createdAt: string;
  agreementAcceptedAt: string;
  cancelledAt: string | null;
  /** True for development sample bookings. */
  sample: boolean;
}

export interface MyReview {
  bookingId: string;
  bikeId: string;
  rating: number;
  text: string;
  createdAt: string;
}

export const REVIEW_MIN_LENGTH = 10;
export const REVIEW_MAX_LENGTH = 500;

/** Status follows the dates: before pickup → upcoming, during → active, after → completed. */
export function bookingStatus(booking: StoredBooking, now: Date): BookingTab {
  if (booking.cancelledAt) return 'cancelled';
  if (now.getTime() < new Date(booking.pickupAt).getTime()) return 'upcoming';
  if (now.getTime() < new Date(booking.returnAt).getTime()) return 'active';
  return 'completed';
}

/** Bookings for a tab, sorted sensibly (soonest first for upcoming/active, newest first otherwise). */
export function bookingsForTab(bookings: readonly StoredBooking[], tab: BookingTab, now: Date): StoredBooking[] {
  const list = bookings.filter((booking) => bookingStatus(booking, now) === tab);
  const ascending = tab === 'upcoming' || tab === 'active';
  return list.sort((a, b) => {
    const diff = new Date(a.pickupAt).getTime() - new Date(b.pickupAt).getTime();
    return ascending ? diff : -diff;
  });
}

export function canCancel(booking: StoredBooking, now: Date): boolean {
  return bookingStatus(booking, now) === 'upcoming';
}

export function canReview(booking: StoredBooking, reviews: readonly MyReview[], now: Date): boolean {
  return bookingStatus(booking, now) === 'completed' && !reviews.some((review) => review.bookingId === booking.id);
}

/** Returns an error message, or null when the review can be saved. */
export function validateReview(rating: number, text: string): string | null {
  if (rating < 1 || rating > 5) return 'Choose a star rating.';
  const length = text.trim().length;
  if (length < REVIEW_MIN_LENGTH) return `Write at least ${REVIEW_MIN_LENGTH} characters.`;
  if (length > REVIEW_MAX_LENGTH) return `Keep it under ${REVIEW_MAX_LENGTH} characters.`;
  return null;
}

/** Converts the booking flow's confirmed booking into the stored shape. */
export function toStoredBooking(confirmed: ConfirmedBooking): StoredBooking {
  const { draft } = confirmed;
  if (!draft.period || !draft.pickupAt || !draft.returnAt) {
    throw new Error('A confirmed booking needs a period, pickup and return time.');
  }
  return {
    id: confirmed.reference,
    reference: confirmed.reference,
    bikeId: draft.bikeId,
    period: draft.period,
    pickupAt: draft.pickupAt.toISOString(),
    returnAt: draft.returnAt.toISOString(),
    delivery: draft.delivery,
    deliveryAddress: draft.delivery ? draft.deliveryAddress.trim() : '',
    helmets: draft.helmets,
    quote: confirmed.quote,
    createdAt: confirmed.createdAt.toISOString(),
    agreementAcceptedAt: confirmed.agreementAcceptedAt.toISOString(),
    cancelledAt: null,
    sample: false,
  };
}

// ---------------------------------------------------------------------------
// Sample bookings (specs live in mock-data; dates are relative to now)
// ---------------------------------------------------------------------------

const DAY = 24 * 60 * 60 * 1000;

function at(now: Date, dayOffset: number, hour: number): Date {
  const date = new Date(now.getTime() + dayOffset * DAY);
  date.setHours(hour, 0, 0, 0);
  return date;
}

export function buildSampleBookings(
  specs: readonly SampleBookingSpec[],
  now: Date,
  bikes: readonly Bike[],
  helmets: readonly Helmet[],
  settings: RentalSettings,
): StoredBooking[] {
  return specs.flatMap((spec) => {
    const bike = bikes.find((item) => item.id === spec.bikeId);
    if (!bike) return [];
    const pickupAt = at(now, spec.startDay, spec.startHour);
    const returnAt = at(now, spec.endDay, spec.endHour);
    const helmetDailyTotal = spec.helmets.reduce(
      (sum, line) => sum + (helmets.find((h) => h.id === line.helmetId)?.pricePerDay ?? 0) * line.quantity,
      0,
    );
    const quote = calculateQuote({
      pricing: bike.pricing,
      period: spec.period,
      pickupAt,
      returnAt,
      helmetDailyTotal,
      delivery: spec.delivery,
      deliveryFee: settings.deliveryFee,
      depositRate: settings.depositRate,
      serviceFee: settings.serviceFee,
    });
    const created = new Date(pickupAt.getTime() - 3 * DAY);
    return [
      {
        id: spec.id,
        reference: `BH-SAMPLE-${spec.id.slice(-1)}`,
        bikeId: spec.bikeId,
        period: spec.period,
        pickupAt: pickupAt.toISOString(),
        returnAt: returnAt.toISOString(),
        delivery: spec.delivery,
        deliveryAddress: spec.deliveryAddress,
        helmets: spec.helmets,
        quote,
        createdAt: created.toISOString(),
        agreementAcceptedAt: created.toISOString(),
        cancelledAt: spec.cancelled ? new Date(pickupAt.getTime() - DAY).toISOString() : null,
        sample: true,
      },
    ];
  });
}

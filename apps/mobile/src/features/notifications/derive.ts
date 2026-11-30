/**
 * In-app notifications built from the renter's real activity on this phone
 * (bookings and verification). Push notifications come with the backend.
 */
import { bookingStatus, type MyReview, type StoredBooking } from '@/features/my-bookings/model';
import type { VerificationState } from '@/features/verification/model';

export type NotificationKind =
  | 'booking_confirmed'
  | 'pickup_soon'
  | 'trip_started'
  | 'review_request'
  | 'booking_cancelled'
  | 'verification_submitted'
  | 'verification_approved'
  | 'verification_rejected';

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  message: string;
  at: string;
  /** Booking the notification is about, if any. */
  bookingId?: string;
}

const HOUR = 60 * 60 * 1000;

export function deriveNotifications(
  bookings: readonly StoredBooking[],
  reviews: readonly MyReview[],
  verification: VerificationState,
  bikeName: (bikeId: string) => string,
  now: Date,
): AppNotification[] {
  const items: AppNotification[] = [];
  const past = (iso: string) => new Date(iso).getTime() <= now.getTime();

  for (const booking of bookings) {
    const name = bikeName(booking.bikeId);
    const base = { bookingId: booking.id };
    items.push({
      ...base,
      id: `${booking.id}:confirmed`,
      kind: 'booking_confirmed',
      title: 'Booking confirmed',
      message: `${name} · ref ${booking.reference}`,
      at: booking.createdAt,
    });

    const status = bookingStatus(booking, now);
    if (status === 'cancelled' && booking.cancelledAt) {
      items.push({ ...base, id: `${booking.id}:cancelled`, kind: 'booking_cancelled', title: 'Booking cancelled', message: name, at: booking.cancelledAt });
      continue;
    }

    const reminderAt = new Date(new Date(booking.pickupAt).getTime() - 24 * HOUR).toISOString();
    if (status === 'upcoming' && past(reminderAt)) {
      items.push({ ...base, id: `${booking.id}:soon`, kind: 'pickup_soon', title: 'Pickup within 24 hours', message: `${name}: bring your NID and driving licence.`, at: reminderAt });
    }
    if (status === 'active' || status === 'completed') {
      items.push({ ...base, id: `${booking.id}:started`, kind: 'trip_started', title: 'Trip started', message: `Ride safe on the ${name}. Helmets on, max 80 km/h.`, at: booking.pickupAt });
    }
    if (status === 'completed' && !reviews.some((review) => review.bookingId === booking.id)) {
      items.push({ ...base, id: `${booking.id}:review`, kind: 'review_request', title: 'How was your ride?', message: `Rate the ${name} and its owner.`, at: booking.returnAt });
    }
  }

  if (verification.submittedAt) {
    items.push({ id: 'verification:submitted', kind: 'verification_submitted', title: 'Documents submitted', message: 'We will let you know once your NID and licence are checked.', at: verification.submittedAt });
  }
  if (verification.reviewedAt && verification.status === 'verified') {
    items.push({ id: 'verification:approved', kind: 'verification_approved', title: 'You are verified', message: 'Your NID and driving licence were approved.', at: verification.reviewedAt });
  }
  if (verification.reviewedAt && verification.status === 'rejected') {
    items.push({ id: 'verification:rejected', kind: 'verification_rejected', title: 'Verification rejected', message: verification.rejectionReason ?? 'Please check your documents and submit again.', at: verification.reviewedAt });
  }

  return items.filter((item) => past(item.at)).sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

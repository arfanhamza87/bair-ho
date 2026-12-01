import { formatBDT, refundForCancellation } from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarX, CircleAlert } from 'lucide-react-native';
import { useState } from 'react';

import { ConfirmationModal, EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useHelmets } from '@/features/helmets/api';
import { describeSelections } from '@/features/helmets/selection';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { BookingDetailView } from '@/features/my-bookings/components/BookingDetailView';
import { bookingStatus, canCancel, canReview } from '@/features/my-bookings/model';
import { combineQueries } from '@/lib/query-state';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/bookings'));

export default function MyBookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { find, reviews, cancel, ready } = useMyBookings();
  const booking = id ? find(id) : undefined;
  const bike = useBike(booking?.bikeId);
  const settings = useRentalSettings();
  const helmets = useHelmets();
  const [confirmCancel, setConfirmCancel] = useState(false);

  const queries = combineQueries(bike, settings, helmets);
  if (booking && queries.error) return <ErrorScreen onRetry={queries.retry} />;
  if (!ready || (booking && queries.loading)) return <LoadingScreen />;

  if (!booking || !bike.data || !settings.data) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Booking not found"
          message="It may have been made on another phone or account."
          actionLabel="My bookings"
          onAction={() => router.replace('/bookings')}
        />
      </Screen>
    );
  }

  const now = new Date();
  const status = bookingStatus(booking, now);
  const refund = refundForCancellation(booking.quote, new Date(booking.pickupAt), now);
  const refundMessage = refund.full
    ? `You'll get a full refund of ${formatBDT(refund.total)}, including your deposit.`
    : `Pickup is less than 24 hours away, so 50% of the charges are refunded: ${formatBDT(refund.total)} including your full deposit.`;

  return (
    <>
      <BookingDetailView
        booking={booking}
        bike={bike.data}
        settings={settings.data}
        status={status}
        helmetDescription={describeSelections(booking.helmets, helmets.data ?? [])}
        review={reviews.find((review) => review.bookingId === booking.id)}
        onCancel={canCancel(booking, now) ? () => setConfirmCancel(true) : undefined}
        onWriteReview={
          canReview(booking, reviews, now)
            ? () => router.push({ pathname: '/reviews/write', params: { bookingId: booking.id } })
            : undefined
        }
        onViewBike={() => router.push({ pathname: '/bike/[id]', params: { id: booking.bikeId } })}
        onBack={goBack}
      />
      <ConfirmationModal
        visible={confirmCancel}
        icon={CalendarX}
        title="Cancel this booking?"
        message={`${refundMessage} The bike will be released for other riders. (Preview: no payment was taken.)`}
        confirmLabel="Cancel booking"
        cancelLabel="Keep booking"
        destructive
        onConfirm={() => {
          cancel(booking.id);
          setConfirmCancel(false);
        }}
        onCancel={() => setConfirmCancel(false)}
      />
    </>
  );
}

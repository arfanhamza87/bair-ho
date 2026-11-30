import { router, useLocalSearchParams } from 'expo-router';
import { CalendarX, CircleAlert } from 'lucide-react-native';
import { useState } from 'react';

import { ConfirmationModal, EmptyState, Screen } from '@/components/ui';
import { useBike, useRentalSettings } from '@/features/bikes/hooks';
import { useHelmets } from '@/features/helmets/api';
import { describeSelections } from '@/features/helmets/selection';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { BookingDetailView } from '@/features/my-bookings/components/BookingDetailView';
import { bookingStatus, canCancel, canReview } from '@/features/my-bookings/model';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/bookings'));

export default function MyBookingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { find, reviews, cancel, ready } = useMyBookings();
  const booking = id ? find(id) : undefined;
  const bike = useBike(booking?.bikeId);
  const settings = useRentalSettings();
  const helmets = useHelmets();
  const [confirmCancel, setConfirmCancel] = useState(false);

  if (!booking || !bike.data || !settings.data) {
    const loading = !ready || (booking && (bike.isPending || settings.isPending));
    if (loading) return <Screen>{null}</Screen>;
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
        message="The bike will be released for other riders. Refund rules are still being finalised; no payment was taken in this preview."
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

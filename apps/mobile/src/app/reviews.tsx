import { router } from 'expo-router';

import { useBikes } from '@/features/bikes/hooks';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { MyReviewsView } from '@/features/my-bookings/components/ReviewViews';
import { bookingsForTab, canReview } from '@/features/my-bookings/model';

export default function MyReviewsScreen() {
  const { bookings, reviews } = useMyBookings();
  const bikes = useBikes();
  const now = new Date();
  const toReview = bookingsForTab(bookings, 'completed', now).filter((booking) => canReview(booking, reviews, now));

  return (
    <MyReviewsView
      toReview={toReview}
      reviews={reviews}
      bikes={bikes.data ?? []}
      onWrite={(bookingId) => router.push({ pathname: '/reviews/write', params: { bookingId } })}
      onOpenBooking={(id) => router.push({ pathname: '/my-bookings/[id]', params: { id } })}
    />
  );
}

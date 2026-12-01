import { router } from 'expo-router';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { ErrorScreen, LoadingScreen } from '@/components/ui';

import { useBikes } from '@/features/bikes/hooks';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { MyReviewsView } from '@/features/my-bookings/components/ReviewViews';
import { bookingsForTab, canReview } from '@/features/my-bookings/model';

export default function MyReviewsScreen() {
  const { bookings, reviews, ready } = useMyBookings();
  const bikes = useBikes();
  const header = <CustomHeader title="My reviews" showBack />;
  if (bikes.isError) return <ErrorScreen header={header} onRetry={() => bikes.refetch()} />;
  if (bikes.isLoading || !ready) return <LoadingScreen header={header} />;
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

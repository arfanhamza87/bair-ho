import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';
import { useState } from 'react';

import { EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBike } from '@/features/bikes/hooks';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { WriteReviewView } from '@/features/my-bookings/components/ReviewViews';
import { canReview } from '@/features/my-bookings/model';

export default function WriteReviewScreen() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  const { find, reviews, addReview } = useMyBookings();
  const booking = bookingId ? find(bookingId) : undefined;
  const bike = useBike(booking?.bikeId);
  // Stays true while the screen animates away, so it doesn't flash "Nothing to review".
  const [submitted, setSubmitted] = useState(false);

  if (!booking || !bike.data || (!submitted && !canReview(booking, reviews, new Date()))) {
    if (booking && bike.isError) return <ErrorScreen onRetry={() => bike.refetch()} />;
    if (booking && bike.isLoading) return <LoadingScreen />;
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Nothing to review"
          message="You can review a booking once it is completed, and only once."
          actionLabel="Go back"
          onAction={() => (router.canGoBack() ? router.back() : router.replace('/reviews'))}
        />
      </Screen>
    );
  }

  return (
    <WriteReviewView
      bike={bike.data}
      onSubmit={(rating, text) => {
        setSubmitted(true);
        addReview({ bookingId: booking.id, bikeId: booking.bikeId, rating, text, createdAt: new Date().toISOString() });
        router.back();
      }}
    />
  );
}

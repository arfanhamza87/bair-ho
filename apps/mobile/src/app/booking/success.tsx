import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, ErrorScreen, LoadingScreen, Screen } from '@/components/ui';
import { useBike } from '@/features/bikes/hooks';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { BookingSuccessView } from '@/features/booking/components/BookingSuccessView';

export default function BookingSuccessScreen() {
  const { confirmed } = useBookingDraft();
  const bikeQuery = useBike(confirmed?.draft.bikeId);

  if (confirmed && bikeQuery.isError) return <ErrorScreen onRetry={() => bikeQuery.refetch()} />;
  if (confirmed && bikeQuery.isLoading) return <LoadingScreen />;

  if (!confirmed || !bikeQuery.data) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="No booking to show"
          message="Start a booking from any bike page."
          actionLabel="Back to home"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  return (
    <BookingSuccessView
      bike={bikeQuery.data}
      booking={confirmed}
      onDone={() => router.dismissTo('/')}
      onViewBooking={() => {
        router.dismissTo('/');
        router.push({ pathname: '/my-bookings/[id]', params: { id: confirmed.reference } });
      }}
    />
  );
}

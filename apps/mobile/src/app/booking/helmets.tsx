import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, ErrorScreen, LoadingSkeleton, Screen } from '@/components/ui';
import { useBookingDraft } from '@/features/booking/BookingDraftProvider';
import { useHelmets } from '@/features/helmets/api';
import { HelmetSelectionView } from '@/features/helmets/components/HelmetSelectionView';

export default function BookingHelmetsScreen() {
  const { draft, update } = useBookingDraft();
  const helmets = useHelmets();

  if (helmets.isError) return <ErrorScreen title="Couldn't load helmets" onRetry={() => helmets.refetch()} />;

  if (helmets.isLoading) {
    return (
      <Screen>
        <LoadingSkeleton height={60} radius={12} />
        <LoadingSkeleton height={200} radius={16} style={{ marginTop: 16 }} />
      </Screen>
    );
  }

  if (!draft || !helmets.data) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Booking details missing"
          message="Start a booking from a bike page first."
          actionLabel="Go back"
          onAction={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        />
      </Screen>
    );
  }

  return (
    <HelmetSelectionView
      helmets={helmets.data}
      selections={draft.helmets}
      onChange={(helmetSelections) => update({ helmets: helmetSelections })}
      onDone={() => router.back()}
      onBack={() => router.back()}
    />
  );
}

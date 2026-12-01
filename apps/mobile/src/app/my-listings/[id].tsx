import { COMMISSION_RATE } from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';
import { View } from 'react-native';

import { CustomHeader } from '@/components/navigation';
import { AppText, EmptyState, ErrorScreen, LoadingScreen, Screen, StatusBadge } from '@/components/ui';
import { useCatalog, useRentalSettings } from '@/features/bikes/hooks';
import { ListingSummary } from '@/features/listing/components/ReviewSteps';
import { listingTitle } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';
import { combineQueries } from '@/lib/query-state';
import { formatDateTime } from '@/utils/dates';

export default function MyListingScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings, ready } = useOwner();
  const catalog = useCatalog();
  const settings = useRentalSettings();
  const listing = listings.find((item) => item.id === id);

  const queries = combineQueries(catalog, settings);
  if (queries.error) return <ErrorScreen onRetry={queries.retry} />;
  if (!ready || queries.loading) return <LoadingScreen />;

  if (!listing) {
    return (
      <Screen>
        <EmptyState
          icon={CircleAlert}
          title="Listing not found"
          message="It may have been made on another phone or account."
          actionLabel="My listings"
          onAction={() => router.replace('/list-bike')}
        />
      </Screen>
    );
  }

  const models = catalog.data?.models ?? [];
  return (
    <Screen>
      <CustomHeader title={listingTitle(listing.draft, models)} subtitle={listing.id} showBack />
      <View className="mb-4 rounded-lg border border-line bg-surface-card p-4">
        <StatusBadge status="pending" label="Pending approval" />
        <AppText variant="bodySm" tone="secondary" className="mt-2">
          Submitted {formatDateTime(new Date(listing.submittedAt))}. It can&apos;t be changed while it&apos;s under review.
        </AppText>
      </View>
      <ListingSummary
        draft={listing.draft}
        categories={catalog.data?.categories ?? []}
        models={models}
        areas={catalog.data?.areas ?? []}
        commissionRate={settings.data?.commissionRate ?? COMMISSION_RATE}
      />
    </Screen>
  );
}

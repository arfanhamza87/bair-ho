import { router, useLocalSearchParams } from 'expo-router';
import { Hourglass } from 'lucide-react-native';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, PrimaryButton } from '@/components/ui';
import { useCatalog } from '@/features/bikes/hooks';
import { listingTitle } from '@/features/listing/content';
import { useOwner } from '@/features/listing/OwnerProvider';
import { colors } from '@/theme';

const NEXT_STEPS = [
  'BairHo reviews your listing, photos and papers.',
  'Our staff may contact you to inspect the bike in person.',
  'Once approved, your bike appears in Explore and renters can book it.',
];

/** Shown after a listing is submitted: pending admin approval. */
export default function ListingSubmittedScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { listings } = useOwner();
  const catalog = useCatalog();
  const listing = listings.find((item) => item.id === id);

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface px-5">
      <View className="flex-1 items-center justify-center">
        <View className="h-28 w-28 items-center justify-center rounded-full border border-warning bg-warning-soft">
          <Hourglass size={44} color={colors.warning.DEFAULT} />
        </View>
        <AppText variant="heading" className="mt-8 text-center" accessibilityLiveRegion="polite">
          Pending admin approval
        </AppText>
        {listing ? (
          <AppText tone="secondary" className="mt-2 text-center">
            {listingTitle(listing.draft, catalog.data?.models ?? [])} · {listing.id}
          </AppText>
        ) : null}

        <View className="mt-8 w-full rounded-lg border border-line bg-surface-card p-4">
          <AppText variant="cardTitle">What happens next</AppText>
          {NEXT_STEPS.map((line, index) => (
            <View key={line} className="mt-3 flex-row items-start">
              <AppText variant="bodySm" weight="bold" tone="accent">
                {index + 1}.
              </AppText>
              <AppText variant="bodySm" tone="secondary" className="ml-2 flex-1">
                {line}
              </AppText>
            </View>
          ))}
        </View>

        <AppText variant="caption" tone="muted" className="mt-4 text-center">
          Preview: the listing is saved on this phone only. Nothing is sent and there is no real review yet.
        </AppText>
      </View>

      <View className="pb-4">
        <PrimaryButton label="View my listings" onPress={() => router.dismissTo('/list-bike')} />
        <Button variant="ghost" label="Back to home" onPress={() => router.dismissTo('/')} className="mt-1" />
      </View>
    </SafeAreaView>
  );
}

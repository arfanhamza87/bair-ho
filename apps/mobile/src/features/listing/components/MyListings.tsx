import { formatBDT, parseWholeNumber } from '@bairho/shared';
import { Image } from 'expo-image';
import { Motorbike } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, StatusBadge } from '@/components/ui';
import { colors } from '@/theme';
import type { BikeModel } from '@/types/bike';
import { formatShortDate } from '@/utils/dates';

import { listingTitle } from '../content';
import type { SubmittedListing } from '../OwnerProvider';

export function ListingCard({ listing, models, onPress }: { listing: SubmittedListing; models: readonly BikeModel[]; onPress: () => void }) {
  const title = listingTitle(listing.draft, models);
  const cover = listing.draft.photos.front;
  const day = parseWholeNumber(listing.draft.pricing.day);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, pending approval, submitted ${formatShortDate(new Date(listing.submittedAt))}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className="flex-row rounded-lg border border-line bg-surface-card p-3">
      <View style={{ width: 88 }} className="overflow-hidden rounded-md bg-surface-elevated">
        {cover ? (
          <Image source={{ uri: cover }} contentFit="cover" style={{ width: 88, height: 72 }} />
        ) : (
          <View className="items-center justify-center" style={{ height: 72 }}>
            <Motorbike size={26} color={colors.content.muted} />
          </View>
        )}
      </View>
      <View className="ml-3 flex-1 justify-between">
        <View>
          <AppText variant="cardTitle" numberOfLines={1}>
            {title}
          </AppText>
          <AppText variant="caption" className="mt-0.5">
            {listing.id} · submitted {formatShortDate(new Date(listing.submittedAt))}
          </AppText>
        </View>
        <View className="mt-2 flex-row items-center justify-between">
          <StatusBadge status="pending" label="Pending approval" />
          {day ? (
            <AppText variant="bodySm" weight="bold">
              {formatBDT(day)}/day
            </AppText>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

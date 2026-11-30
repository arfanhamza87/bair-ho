import { MessageSquareText } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Avatar, Button, Rating } from '@/components/ui';
import { colors } from '@/theme';
import type { BikeReview } from '@/types/bike';

const INITIAL_COUNT = 3;

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

interface ReviewsSectionProps {
  /** Overall rating and total review count for the bike. */
  rating: number;
  reviewCount: number;
  reviews: readonly BikeReview[];
}

export function ReviewsSection({ rating, reviewCount, reviews }: ReviewsSectionProps) {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? reviews : reviews.slice(0, INITIAL_COUNT);

  return (
    <View>
      {/* Summary */}
      <View className="flex-row items-center rounded-lg border border-line bg-surface-card p-4">
        <AppText variant="display" weight="extrabold">
          {rating.toFixed(1)}
        </AppText>
        <View className="ml-4">
          <Rating value={rating} variant="stars" />
          <AppText variant="bodySm" tone="secondary" className="mt-1">
            Based on {reviewCount} {reviewCount === 1 ? 'rental' : 'rentals'}
          </AppText>
        </View>
      </View>

      {reviews.length === 0 ? (
        <View className="mt-3 flex-row items-center rounded-lg border border-line bg-surface-card p-4">
          <MessageSquareText size={18} color={colors.content.muted} />
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            No written reviews yet. Riders can review this bike after their rental.
          </AppText>
        </View>
      ) : (
        <>
          {shown.map((review) => (
            <View key={review.id} className="mt-3 rounded-lg border border-line bg-surface-card p-4">
              <View className="flex-row items-center">
                <Avatar name={review.author} size={36} />
                <View className="ml-3 flex-1">
                  <AppText variant="bodySm" weight="bold">
                    {review.author}
                  </AppText>
                  <AppText variant="caption">{formatDate(review.date)}</AppText>
                </View>
                <Rating value={review.rating} variant="stars" size={12} />
              </View>
              <AppText variant="bodySm" tone="secondary" className="mt-3">
                {review.text}
              </AppText>
            </View>
          ))}
          {reviews.length > INITIAL_COUNT ? (
            <Button
              variant="ghost"
              label={expanded ? 'Show fewer reviews' : `Show all ${reviews.length} written reviews`}
              onPress={() => setExpanded((value) => !value)}
              className="mt-2"
            />
          ) : null}
        </>
      )}
    </View>
  );
}

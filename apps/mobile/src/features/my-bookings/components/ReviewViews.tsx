import { MessageSquareText, Star } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { BikeImage } from '@/components/bike/BikeImage';
import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, CustomInput, EmptyState, PrimaryButton, Rating, Screen, SectionHeader } from '@/components/ui';
import { BikeMiniCard } from '@/features/booking/components/BookingParts';
import { colors } from '@/theme';
import { bikeName, type Bike } from '@/types/bike';
import { formatShortDate } from '@/utils/dates';

import { REVIEW_MAX_LENGTH, validateReview, type MyReview, type StoredBooking } from '../model';

const findBike = (bikes: readonly Bike[], id: string) => bikes.find((bike) => bike.id === id);

function BikeRow({ bike, children, onPress, label }: { bike: Bike | undefined; children: React.ReactNode; onPress: () => void; label: string }) {
  const name = bike ? bikeName(bike) : 'Bike no longer listed';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className="flex-row items-start rounded-lg border border-line bg-surface-card p-3">
      <View style={{ width: 64 }}>
        <BikeImage uri={bike?.imageUrl} label={name} aspectRatio={1} compact className="rounded-md" />
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="cardTitle" numberOfLines={1}>
          {name}
        </AppText>
        {children}
      </View>
    </Pressable>
  );
}

export interface MyReviewsViewProps {
  /** Completed bookings still waiting for a review. */
  toReview: readonly StoredBooking[];
  reviews: readonly MyReview[];
  bikes: readonly Bike[];
  onWrite: (bookingId: string) => void;
  onOpenBooking: (bookingId: string) => void;
}

export function MyReviewsView({ toReview, reviews, bikes, onWrite, onOpenBooking }: MyReviewsViewProps) {
  return (
    <Screen>
      <CustomHeader title="My reviews" showBack />
      {toReview.length === 0 && reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title="No reviews yet"
          message="After a rental is completed you can rate the bike and the owner here."
        />
      ) : null}

      {toReview.length > 0 ? (
        <View>
          <SectionHeader title="Waiting for your review" />
          <View className="mt-3 gap-3">
            {toReview.map((booking) => {
              const bike = findBike(bikes, booking.bikeId);
              const label = bike ? bikeName(bike) : 'Bike';
              return (
                <BikeRow key={booking.id} bike={bike} label={`Write a review for ${label}`} onPress={() => onWrite(booking.id)}>
                  <AppText variant="caption" className="mt-0.5">
                    Returned {formatShortDate(new Date(booking.returnAt))}
                  </AppText>
                  <AppText variant="bodySm" weight="semibold" tone="accent" className="mt-1">
                    Write a review
                  </AppText>
                </BikeRow>
              );
            })}
          </View>
        </View>
      ) : null}

      {reviews.length > 0 ? (
        <View className={toReview.length > 0 ? 'mt-8' : undefined}>
          <SectionHeader title="Your reviews" />
          <View className="mt-3 gap-3">
            {reviews.map((review) => {
              const bike = findBike(bikes, review.bikeId);
              return (
                <BikeRow
                  key={review.bookingId}
                  bike={bike}
                  label={`Your review of ${bike ? bikeName(bike) : 'a bike'}, ${review.rating} stars`}
                  onPress={() => onOpenBooking(review.bookingId)}>
                  <Rating value={review.rating} variant="stars" size={14} className="mt-1" />
                  <AppText variant="bodySm" tone="secondary" className="mt-1" numberOfLines={3}>
                    {review.text}
                  </AppText>
                  <AppText variant="caption" tone="muted" className="mt-1">
                    {formatShortDate(new Date(review.createdAt))}
                  </AppText>
                </BikeRow>
              );
            })}
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

const RATING_WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

export function StarPicker({ value, onChange }: { value: number; onChange: (rating: number) => void }) {
  return (
    <View accessibilityRole="radiogroup" className="flex-row items-center">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <Pressable
            key={star}
            onPress={() => onChange(star)}
            accessibilityRole="radio"
            accessibilityState={{ checked: star === value }}
            accessibilityLabel={`${star} star${star === 1 ? '' : 's'}`}
            hitSlop={4}
            className="mr-2 p-1">
            <Star
              size={34}
              color={filled ? colors.warning.DEFAULT : colors.content.muted}
              fill={filled ? colors.warning.DEFAULT : 'transparent'}
            />
          </Pressable>
        );
      })}
      {value > 0 ? (
        <AppText variant="bodySm" weight="semibold" tone="secondary" className="ml-1">
          {RATING_WORDS[value]}
        </AppText>
      ) : null}
    </View>
  );
}

export interface WriteReviewViewProps {
  bike: Bike;
  onSubmit: (rating: number, text: string) => void;
}

export function WriteReviewView({ bike, onSubmit }: WriteReviewViewProps) {
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);

  function submit() {
    const problem = validateReview(rating, text);
    setError(problem);
    if (!problem) onSubmit(rating, text.trim());
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <CustomHeader title="Write a review" showBack />
      <BikeMiniCard bike={bike} />

      <AppText variant="cardTitle" className="mt-6">
        How was your ride?
      </AppText>
      <View className="mt-3">
        <StarPicker value={rating} onChange={setRating} />
      </View>

      <CustomInput
        label="Your review"
        placeholder="Bike condition, handover, the owner…"
        value={text}
        onChangeText={setText}
        multiline
        maxLength={REVIEW_MAX_LENGTH}
        textAlignVertical="top"
        inputClassName="min-h-28"
        hint={`${text.trim().length}/${REVIEW_MAX_LENGTH}`}
        className="mt-6"
      />

      {error ? (
        <AppText variant="bodySm" tone="danger" className="mt-3" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}

      <AppText variant="caption" tone="muted" className="mt-4">
        Preview: your review is saved on this phone only and isn&apos;t published yet.
      </AppText>

      <View className="mt-auto pt-8">
        <PrimaryButton label="Submit review" onPress={submit} />
      </View>
    </Screen>
  );
}

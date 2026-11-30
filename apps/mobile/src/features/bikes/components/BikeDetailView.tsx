import { formatBDT } from '@bairho/shared';
import {
  CalendarClock,
  ChevronLeft,
  Heart,
  LockKeyhole,
  MapPin,
  MessageCircle,
  Share2,
} from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BikeInfoCard, ImageGallery, PhotoCredit } from '@/components/bike';
import {
  Accordion,
  AppText,
  BottomSheet,
  ConfirmationModal,
  PriceTag,
  PrimaryButton,
  Rating,
  StatusBadge,
} from '@/components/ui';
import { startBooking } from '@/features/booking/navigation';
import { SampleDataNotice } from '@/features/home/components/SampleDataNotice';
import { colors } from '@/theme';
import { areaLabel, bikeName, type Bike, type BikeReview, type RentalSettings } from '@/types/bike';

import { BIKE_DATA_SOURCE } from '../api';
import { RENTAL_CONDITIONS, SAFETY_REQUIREMENTS } from '../rental-terms';
import {
  DetailSection,
  FeatureList,
  LocationCard,
  OwnerCard,
  PricingCard,
  TermList,
} from './detail/DetailParts';
import { ReviewsSection } from './detail/ReviewsSection';

export interface BikeDetailViewProps {
  bike: Bike;
  categoryLabel: string;
  reviews: readonly BikeReview[];
  settings: RentalSettings | undefined;
  /** Cheapest helmet price per day. */
  helmetFromPrice?: number | null;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  onBack: () => void;
}

/** Message shared via the system share sheet. */
export function shareMessage(bike: Bike): string {
  return `${bikeName(bike)} for rent on BairHo: from ${formatBDT(bike.pricing.day)}/day in ${areaLabel(bike.area)}. bairho://bike/${bike.id}`;
}

function HeaderButton({
  label,
  onPress,
  children,
  selected,
}: {
  label: string;
  onPress: () => void;
  children: ReactNode;
  selected?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected }}
      hitSlop={8}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface/90">
      {children}
    </Pressable>
  );
}

export function BikeDetailView({
  bike,
  categoryLabel,
  reviews,
  settings,
  helmetFromPrice,
  isWishlisted,
  onToggleWishlist,
  onBack,
}: BikeDetailViewProps) {
  const insets = useSafeAreaInsets();
  const [photoIndex, setPhotoIndex] = useState(0);
  const [bookingInfoOpen, setBookingInfoOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  const name = bikeName(bike);
  const isAvailable = bike.availability === 'available';
  const currentPhoto = bike.model.photos[photoIndex];

  function handleBook() {
    if (!startBooking(bike.id)) setBookingInfoOpen(true);
  }

  function handleShare() {
    Share.share({ message: shareMessage(bike) }).catch(() => undefined);
  }

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}>
        {/* Gallery + floating actions */}
        <View>
          <ImageGallery photos={bike.model.photos} label={name} onIndexChange={setPhotoIndex} />
          <View
            className="absolute left-5 right-5 flex-row items-center justify-between"
            style={{ top: insets.top + 8 }}
            pointerEvents="box-none">
            <HeaderButton label="Go back" onPress={onBack}>
              <ChevronLeft size={22} color={colors.content.DEFAULT} />
            </HeaderButton>
            <View className="flex-row" style={{ gap: 10 }}>
              <HeaderButton label="Share" onPress={handleShare}>
                <Share2 size={19} color={colors.content.DEFAULT} />
              </HeaderButton>
              <HeaderButton
                label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                onPress={onToggleWishlist}
                selected={isWishlisted}>
                <Heart
                  size={20}
                  color={isWishlisted ? colors.accent.DEFAULT : colors.content.DEFAULT}
                  fill={isWishlisted ? colors.accent.DEFAULT : 'transparent'}
                />
              </HeaderButton>
            </View>
          </View>
        </View>

        <View className="px-5 pt-3">
          {currentPhoto ? <PhotoCredit photo={currentPhoto} className="mb-4" /> : null}
          {BIKE_DATA_SOURCE === 'sample' ? <SampleDataNotice className="mb-4" /> : null}

          {/* Title */}
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <AppText variant="overline" tone="accent">
                {categoryLabel} · {bike.model.engineCc}cc
              </AppText>
              <AppText variant="heading" className="mt-1">
                {name}
              </AppText>
            </View>
            <StatusBadge status={bike.availability} className="mt-1" />
          </View>
          <View className="mt-2 flex-row items-center">
            <Rating value={bike.rating} reviewCount={bike.reviewCount} />
            <AppText tone="muted" className="mx-2">
              ·
            </AppText>
            <MapPin size={14} color={colors.content.secondary} />
            <AppText variant="bodySm" tone="secondary" className="ml-1 flex-1" numberOfLines={1}>
              {areaLabel(bike.area)}
            </AppText>
          </View>

          <DetailSection title="Pricing">
            <PricingCard bike={bike} settings={settings} helmetFromPrice={helmetFromPrice} />
          </DetailSection>

          <DetailSection title="About this bike">
            <AppText tone="secondary">{bike.description}</AppText>
            <View className="mt-4">
              <FeatureList features={bike.features} />
            </View>
          </DetailSection>

          <DetailSection title="Bike details">
            <BikeInfoCard bike={bike} categoryLabel={categoryLabel} />
          </DetailSection>

          <DetailSection title="Owner">
            <OwnerCard bike={bike} onContact={() => setContactOpen(true)} />
          </DetailSection>

          <DetailSection title="Pickup location">
            <LocationCard bike={bike} />
          </DetailSection>

          <View className="mt-9">
            <Accordion title="Rental rules and safety" subtitle="Helmets, documents, deposit and returns">
              <AppText variant="overline" tone="muted" className="mt-3">
                Safety
              </AppText>
              <TermList items={SAFETY_REQUIREMENTS} tone="safety" bare />
              <AppText variant="overline" tone="muted" className="mt-3">
                Rental conditions (draft)
              </AppText>
              <TermList items={RENTAL_CONDITIONS} bare />
            </Accordion>
          </View>

          <DetailSection title="Customer reviews">
            <ReviewsSection rating={bike.rating} reviewCount={bike.reviewCount} reviews={reviews} />
          </DetailSection>
        </View>
      </ScrollView>

      {/* Sticky booking bar */}
      <View
        className="absolute bottom-0 left-0 right-0 flex-row items-center border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <View className="mr-4">
          <AppText variant="caption">From</AppText>
          <PriceTag amount={bike.pricing.day} />
        </View>
        <PrimaryButton
          label={isAvailable ? 'Book Now' : 'Not available now'}
          leftIcon={CalendarClock}
          disabled={!isAvailable}
          onPress={handleBook}
          className="flex-1"
        />
      </View>

      <ConfirmationModal
        visible={bookingInfoOpen}
        icon={CalendarClock}
        title="Booking opens soon"
        message="Booking with helmets, verification and payment arrives in the next update. You can browse, compare and save bikes now."
        confirmLabel="Got it"
        hideCancel
        onConfirm={() => setBookingInfoOpen(false)}
        onCancel={() => setBookingInfoOpen(false)}
      />

      <BottomSheet
        visible={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Contact ${bike.owner.name}`}
        subtitle="Keeping owners and riders safe">
        <View className="flex-row items-start rounded-lg border border-line bg-surface-card p-4">
          <LockKeyhole size={18} color={colors.accent.DEFAULT} />
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            To protect everyone’s privacy, phone numbers are shared only after a booking is
            confirmed. In-app messaging is coming soon.
          </AppText>
        </View>
        <View className="mt-3 flex-row items-start rounded-lg border border-line bg-surface-card p-4">
          <MessageCircle size={18} color={colors.content.secondary} />
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            {bike.owner.responseTime
              ? `${bike.owner.name} usually replies ${bike.owner.responseTime}.`
              : `${bike.owner.name} is new on BairHo.`}
          </AppText>
        </View>
        <PrimaryButton
          label={isAvailable ? 'Request booking' : 'Close'}
          onPress={() => {
            setContactOpen(false);
            if (isAvailable) handleBook();
          }}
          className="mb-2 mt-5"
        />
      </BottomSheet>
    </View>
  );
}

import { router, useLocalSearchParams } from 'expo-router';
import {
  BadgeCheck,
  CalendarClock,
  ChevronLeft,
  CircleAlert,
  HardHat,
  MapPin,
  ShieldCheck,
  Store,
  Truck,
  UserRound,
  type LucideIcon,
} from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { BikeImage, PhotoCredit, PriceBreakdown, SpecsTable } from '@/components/bike';
import {
  AppText,
  ConfirmationModal,
  EmptyState,
  LoadingSkeleton,
  PriceTag,
  PrimaryButton,
  Rating,
  StatusBadge,
} from '@/components/ui';
import { BIKE_DATA_SOURCE } from '@/features/bikes/api';
import { useBike, useCatalog } from '@/features/bikes/hooks';
import { SampleDataNotice } from '@/features/home/components/SampleDataNotice';
import { colors } from '@/theme';
import { areaLabel, bikeName } from '@/types/bike';

function SpecPill({ label }: { label: string }) {
  return (
    <View className="rounded-full border border-line bg-surface-card px-3 py-1.5">
      <AppText variant="caption" weight="semibold" tone="primary">
        {label}
      </AppText>
    </View>
  );
}

function IncludedRow({
  icon: Icon,
  title,
  description,
  available = true,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  available?: boolean;
}) {
  return (
    <View className="flex-row items-start py-3">
      <View
        className={`h-9 w-9 items-center justify-center rounded-full ${available ? 'bg-success-soft' : 'bg-surface-elevated'}`}>
        <Icon size={18} color={available ? colors.success.DEFAULT : colors.content.muted} />
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="cardTitle" tone={available ? 'primary' : 'secondary'}>
          {title}
        </AppText>
        <AppText variant="bodySm" tone="secondary" className="mt-0.5">
          {description}
        </AppText>
      </View>
    </View>
  );
}

export default function BikeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const bikeQuery = useBike(id);
  const catalog = useCatalog();
  const [bookingInfoOpen, setBookingInfoOpen] = useState(false);

  const backButton = (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      hitSlop={8}
      className="h-11 w-11 items-center justify-center rounded-full border border-line bg-surface/90">
      <ChevronLeft size={22} color={colors.content.DEFAULT} />
    </Pressable>
  );

  if (bikeQuery.isPending) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-surface px-5">
        <View className="py-2">{backButton}</View>
        <LoadingSkeleton aspectRatio={4 / 3} radius={16} />
        <LoadingSkeleton width="70%" height={28} style={{ marginTop: 20 }} />
        <LoadingSkeleton width="45%" height={16} style={{ marginTop: 12 }} />
        <LoadingSkeleton height={72} radius={12} style={{ marginTop: 24 }} />
      </SafeAreaView>
    );
  }

  const bike = bikeQuery.data;
  if (!bike) {
    return (
      <SafeAreaView edges={['top']} className="flex-1 bg-surface px-5">
        <View className="py-2">{backButton}</View>
        <EmptyState
          icon={CircleAlert}
          title="Bike not found"
          message="This listing may have been removed."
          actionLabel="Back to home"
          onAction={() => router.replace('/')}
        />
      </SafeAreaView>
    );
  }

  const name = bikeName(bike);
  const category =
    catalog.data?.categories.find((item) => item.id === bike.model.category)?.label ??
    bike.model.category;
  const isAvailable = bike.availability === 'available';

  return (
    <View className="flex-1 bg-surface">
      <ScrollView contentContainerStyle={{ paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View>
          <BikeImage uri={bike.imageUrl} label={name} aspectRatio={4 / 3} />
          <View
            className="absolute left-5 right-5 flex-row items-center justify-between"
            style={{ top: insets.top + 8 }}>
            {backButton}
            <StatusBadge status={bike.availability} overlay />
          </View>
        </View>

        <View className="px-5 pt-3">
          {bike.model.photo ? <PhotoCredit photo={bike.model.photo} className="mb-4" /> : null}
          {BIKE_DATA_SOURCE === 'sample' ? <SampleDataNotice className="mb-4" /> : null}

          <AppText variant="heading">{name}</AppText>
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

          <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
            <SpecPill label={category} />
            <SpecPill label={`${bike.model.engineCc}cc`} />
            <SpecPill label={String(bike.year)} />
            <SpecPill label={bike.transmission === 'automatic' ? 'Automatic' : 'Manual'} />
          </View>

          <AppText variant="section" className="mt-8">
            Rental prices
          </AppText>
          <PriceBreakdown pricing={bike.pricing} className="mt-3" />

          <AppText variant="section" className="mt-8">
            Specifications
          </AppText>
          <View className="mt-3">
            <SpecsTable model={bike.model} />
          </View>

          <AppText variant="section" className="mt-8">
            What&apos;s included
          </AppText>
          <View className="mt-1">
            <IncludedRow
              icon={HardHat}
              title="Two helmets"
              description="Helmets for rider and passenger come with every booking."
            />
            <IncludedRow
              icon={ShieldCheck}
              title="Papers checked at handover"
              description="Your NID and licence are checked in person when you collect the bike."
            />
            <IncludedRow
              icon={Truck}
              title={bike.doorstepDelivery ? 'Doorstep delivery' : 'Pickup only'}
              description={
                bike.doorstepDelivery
                  ? 'The owner can deliver this bike to your address.'
                  : `Collect the bike in ${bike.area.name}.`
              }
              available={bike.doorstepDelivery}
            />
          </View>

          <AppText variant="section" className="mt-8">
            Owner
          </AppText>
          <View className="mt-3 flex-row items-center rounded-lg border border-line bg-surface-card p-4">
            <View className="h-12 w-12 items-center justify-center rounded-full bg-surface-elevated">
              {bike.ownerType === 'shop' ? (
                <Store size={22} color={colors.content.secondary} />
              ) : (
                <UserRound size={22} color={colors.content.secondary} />
              )}
            </View>
            <View className="ml-3 flex-1">
              <AppText variant="cardTitle">
                {bike.ownerType === 'shop' ? 'Rental shop' : 'Individual owner'}
              </AppText>
              <AppText variant="bodySm" tone="secondary" className="mt-0.5">
                Listed {new Date(bike.listedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
              </AppText>
            </View>
            {bike.isVerified ? (
              <View className="flex-row items-center">
                <BadgeCheck size={16} color={colors.success.DEFAULT} />
                <AppText variant="caption" tone="success" className="ml-1">
                  Verified
                </AppText>
              </View>
            ) : null}
          </View>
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
          label={isAvailable ? 'Request booking' : 'Not available now'}
          leftIcon={CalendarClock}
          disabled={!isAvailable}
          onPress={() => setBookingInfoOpen(true)}
          className="flex-1"
        />
      </View>

      <ConfirmationModal
        visible={bookingInfoOpen}
        icon={CalendarClock}
        title="Booking opens soon"
        message="Online booking with helmets, verification and payment is coming in an upcoming update. You can browse and compare bikes now."
        confirmLabel="Got it"
        hideCancel
        onConfirm={() => setBookingInfoOpen(false)}
        onCancel={() => setBookingInfoOpen(false)}
      />
    </View>
  );
}

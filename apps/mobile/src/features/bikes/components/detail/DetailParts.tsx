import { formatBDT } from '@bairho/shared';
import {
  BadgeCheck,
  Check,
  HardHat,
  MapPin,
  MessageCircle,
  Navigation,
  Star,
  Store,
  Truck,
  Wallet,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { PriceBreakdown } from '@/components/bike/PriceBreakdown';
import { AppText, Avatar, SecondaryButton } from '@/components/ui';
import { colors } from '@/theme';
import type { Bike, BikeCondition, RentalSettings } from '@/types/bike';

import type { TermItem } from '../../rental-terms';

const CONDITION_LABEL: Record<BikeCondition, string> = {
  excellent: 'Excellent',
  good: 'Good',
  fair: 'Fair',
};

const monthYear = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });

export function DetailSection({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <View className="mt-9">
      <AppText variant="section">{title}</AppText>
      {subtitle ? (
        <AppText variant="bodySm" tone="secondary" className="mt-1">
          {subtitle}
        </AppText>
      ) : null}
      <View className="mt-3">{children}</View>
    </View>
  );
}

/** 2-column grid of basic information. */
export function QuickFacts({ bike, categoryLabel }: { bike: Bike; categoryLabel: string }) {
  const facts: { label: string; value: string }[] = [
    { label: 'Brand', value: bike.model.brand },
    { label: 'Model', value: bike.model.name },
    { label: 'Category', value: categoryLabel },
    { label: 'Engine', value: `${bike.model.engineCc}cc` },
    { label: 'Year', value: String(bike.year) },
    { label: 'Transmission', value: bike.transmission === 'automatic' ? 'Automatic' : 'Manual' },
    ...(bike.odometerKm !== undefined
      ? [{ label: 'Mileage (odometer)', value: `${bike.odometerKm.toLocaleString('en-US')} km` }]
      : []),
    { label: 'Condition', value: CONDITION_LABEL[bike.condition] },
  ];
  return (
    <View className="flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>
      {facts.map((fact) => (
        <View
          key={fact.label}
          accessible
          accessibilityLabel={`${fact.label}: ${fact.value}`}
          className="w-[48.5%] rounded-md border border-line bg-surface-card px-3 py-3">
          <AppText variant="overline" tone="muted">
            {fact.label}
          </AppText>
          <AppText variant="cardTitle" className="mt-1" numberOfLines={1}>
            {fact.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function PriceRow({ icon: Icon, label, hint, value }: { icon: typeof Wallet; label: string; hint: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}. ${hint}`} className="flex-row items-center border-t border-line py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-elevated">
        <Icon size={18} color={colors.content.secondary} />
      </View>
      <View className="ml-3 flex-1">
        <AppText variant="bodySm" weight="semibold">
          {label}
        </AppText>
        <AppText variant="caption">{hint}</AppText>
      </View>
      <AppText variant="cardTitle" weight="extrabold">
        {value}
      </AppText>
    </View>
  );
}

export function PricingCard({ bike, settings }: { bike: Bike; settings: RentalSettings | undefined }) {
  return (
    <View className="rounded-lg border border-line bg-surface-card p-4">
      <PriceBreakdown pricing={bike.pricing} />
      <View className="mt-4">
        <PriceRow
          icon={Wallet}
          label="Security deposit"
          hint="Refundable after the return inspection"
          value={formatBDT(bike.deposit)}
        />
        {settings ? (
          <PriceRow
            icon={HardHat}
            label={`Helmets (${settings.helmetsPerBooking} included)`}
            hint="Rider and passenger, charged per helmet per day"
            value={`${formatBDT(settings.helmetFeePerDay)}/day`}
          />
        ) : null}
      </View>
      <AppText variant="caption" tone="muted" className="mt-1">
        Sample deposit and helmet charges for preview. Final amounts are confirmed at booking.
      </AppText>
    </View>
  );
}

export function OwnerCard({ bike, onContact }: { bike: Bike; onContact: () => void }) {
  const { owner } = bike;
  return (
    <View className="rounded-lg border border-line bg-surface-card p-4">
      <View className="flex-row items-center">
        <Avatar name={owner.name} uri={owner.avatarUrl} size={56} />
        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <AppText variant="cardTitle" numberOfLines={1} className="flex-shrink">
              {owner.name}
            </AppText>
            {owner.isVerified ? (
              <BadgeCheck size={16} color={colors.success.DEFAULT} style={{ marginLeft: 6 }} accessibilityLabel="Verified owner" />
            ) : null}
          </View>
          <View className="mt-0.5 flex-row items-center">
            {owner.type === 'shop' ? <Store size={13} color={colors.content.secondary} /> : null}
            <AppText variant="caption" className={owner.type === 'shop' ? 'ml-1' : undefined}>
              {owner.type === 'shop' ? 'Rental shop' : 'Individual owner'} · Member since {monthYear(owner.memberSince)}
            </AppText>
          </View>
          <AppText variant="caption" tone={owner.isVerified ? 'success' : 'warning'} className="mt-0.5">
            {owner.isVerified ? 'Identity verified by BairHo' : 'Verification in progress'}
          </AppText>
        </View>
      </View>

      <View className="mt-4 flex-row rounded-md border border-line">
        <View accessible accessibilityLabel={`Owner rating ${owner.rating.toFixed(1)} out of 5`} className="flex-1 items-center py-3">
          <View className="flex-row items-center">
            <Star size={14} color={colors.warning.DEFAULT} fill={colors.warning.DEFAULT} />
            <AppText variant="cardTitle" weight="extrabold" className="ml-1">
              {owner.rating.toFixed(1)}
            </AppText>
          </View>
          <AppText variant="caption">Rating</AppText>
        </View>
        <View accessible accessibilityLabel={`${owner.completedRentals} completed rentals`} className="flex-1 items-center border-l border-line py-3">
          <AppText variant="cardTitle" weight="extrabold">
            {owner.completedRentals}
          </AppText>
          <AppText variant="caption">Rentals</AppText>
        </View>
        <View accessible accessibilityLabel={`Usually replies ${owner.responseTime ?? 'not known yet'}`} className="flex-1 items-center border-l border-line px-2 py-3">
          <AppText variant="bodySm" weight="bold" numberOfLines={1}>
            {owner.responseTime ? owner.responseTime.replace('within ', '< ') : '—'}
          </AppText>
          <AppText variant="caption">Replies</AppText>
        </View>
      </View>

      <SecondaryButton label="Contact owner" leftIcon={MessageCircle} onPress={onContact} className="mt-4" />
    </View>
  );
}

/**
 * Approximate pickup area. A stylised placeholder until the Maps milestone
 * (Google Maps needs an API key and is billed). Exact address is never shown
 * before booking, so this stays "approximate" even with a real map.
 */
export function LocationCard({ bike }: { bike: Bike }) {
  return (
    <View className="overflow-hidden rounded-lg border border-line bg-surface-card">
      <View
        accessible
        accessibilityLabel={`Map placeholder showing the approximate pickup area: ${bike.area.name}, ${bike.area.city}`}
        className="h-44 overflow-hidden bg-surface-elevated">
        {/* Stylised streets */}
        <View className="absolute left-0 right-0 top-12 h-2 bg-line-strong" />
        <View className="absolute left-0 right-0 top-32 h-1 bg-line" />
        <View className="absolute bottom-0 top-0 left-16 w-2 bg-line-strong" />
        <View className="absolute bottom-0 top-0 right-24 w-1 bg-line" />
        <View className="absolute left-1/3 top-20 h-1 w-40 rotate-45 bg-line" />
        {/* Approximate area */}
        <View className="absolute inset-0 items-center justify-center">
          <View className="h-28 w-28 items-center justify-center rounded-full border border-accent/60 bg-accent-soft">
            <View className="h-10 w-10 items-center justify-center rounded-full bg-accent-strong">
              <MapPin size={20} color={colors.content.DEFAULT} />
            </View>
          </View>
        </View>
        <View className="absolute left-3 top-3 rounded-full bg-surface/90 px-3 py-1">
          <AppText variant="caption" weight="semibold" tone="primary">
            Approximate area
          </AppText>
        </View>
      </View>
      <View className="p-4">
        <View className="flex-row items-center">
          <Navigation size={16} color={colors.accent.DEFAULT} />
          <AppText variant="cardTitle" className="ml-2">
            {bike.area.name}, {bike.area.city}
          </AppText>
        </View>
        <AppText variant="bodySm" tone="secondary" className="mt-1">
          The exact pickup point is shared after your booking is confirmed.
        </AppText>
        <View className="mt-3 flex-row items-center">
          <Truck size={16} color={bike.doorstepDelivery ? colors.success.DEFAULT : colors.content.muted} />
          <AppText variant="bodySm" tone={bike.doorstepDelivery ? 'success' : 'secondary'} className="ml-2">
            {bike.doorstepDelivery ? 'Doorstep delivery available' : 'Pickup only'}
          </AppText>
        </View>
      </View>
    </View>
  );
}

export function FeatureList({ features }: { features: readonly string[] }) {
  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {features.map((feature) => (
        <View key={feature} className="flex-row items-center rounded-full border border-line bg-surface-card px-3 py-2">
          <Check size={14} color={colors.success.DEFAULT} />
          <AppText variant="bodySm" weight="medium" className="ml-1.5">
            {feature}
          </AppText>
        </View>
      ))}
    </View>
  );
}

export function TermList({ items, tone = 'neutral' }: { items: readonly TermItem[]; tone?: 'neutral' | 'safety' }) {
  return (
    <View className="rounded-lg border border-line bg-surface-card px-4">
      {items.map(({ icon: Icon, text }, index) => (
        <View key={text} className={`flex-row items-start py-3 ${index > 0 ? 'border-t border-line' : ''}`}>
          <View
            className={`h-8 w-8 items-center justify-center rounded-full ${tone === 'safety' ? 'bg-success-soft' : 'bg-surface-elevated'}`}>
            <Icon size={16} color={tone === 'safety' ? colors.success.DEFAULT : colors.content.secondary} />
          </View>
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            {text}
          </AppText>
        </View>
      ))}
    </View>
  );
}

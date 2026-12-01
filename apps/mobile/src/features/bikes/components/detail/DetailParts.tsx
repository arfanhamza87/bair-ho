import { DEPOSIT_RATE, formatBDT, securityDeposit } from '@bairho/shared';
import {
  BadgeCheck,
  Check,
  HardHat,
  MapPin,
  MessageCircle,
  Navigation,
  Receipt,
  Star,
  Truck,
  Wallet,
} from 'lucide-react-native';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { PriceBreakdown } from '@/components/bike/PriceBreakdown';
import { AppText, Avatar, SecondaryButton } from '@/components/ui';
import { colors } from '@/theme';
import type { Bike, RentalSettings } from '@/types/bike';

import type { TermItem } from '../../rental-terms';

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

function PriceRow({ icon: Icon, label, hint, value }: { icon: typeof Wallet; label: string; hint: string; value: string }) {
  return (
    <View accessible accessibilityLabel={`${label}: ${value}. ${hint}`} className="flex-row items-center border-t border-line py-3">
      <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-elevated">
        <Icon size={18} color={colors.content.secondary} />
      </View>
      {/* min-w-0 lets the text wrap; the price keeps its width and a gap (it overlapped "from ৳40/day"). */}
      <View className="ml-3 min-w-0 flex-1">
        <AppText variant="bodySm" weight="semibold">
          {label}
        </AppText>
        <AppText variant="caption">{hint}</AppText>
      </View>
      <AppText variant="cardTitle" weight="extrabold" className="ml-3 shrink-0">
        {value}
      </AppText>
    </View>
  );
}

export function PricingCard({
  bike,
  settings,
  helmetFromPrice,
}: {
  bike: Bike;
  settings: RentalSettings | undefined;
  /** Cheapest helmet price per day, for the "from" hint. */
  helmetFromPrice?: number | null;
}) {
  return (
    <View className="rounded-lg border border-line bg-surface-card p-4">
      <PriceBreakdown pricing={bike.pricing} />
      <View className="mt-4">
        <PriceRow
          icon={Wallet}
          label={`Security deposit (${Math.round((settings?.depositRate ?? DEPOSIT_RATE) * 100)}%)`}
          hint="Of your rental total, refunded after the return check. Shown for 1 day."
          value={formatBDT(securityDeposit(bike.pricing.day, settings?.depositRate))}
        />
        {settings && helmetFromPrice ? (
          <PriceRow
            icon={HardHat}
            label={`Helmets (${settings.helmetsPerBooking} required)`}
            hint="Rider and passenger, chosen at booking, per helmet per day"
            value={`from ${formatBDT(helmetFromPrice)}/day`}
          />
        ) : null}
        {settings && settings.serviceFee > 0 ? (
          <PriceRow
            icon={Receipt}
            label="Booking fee"
            hint="BairHo service fee, once per booking"
            value={formatBDT(settings.serviceFee)}
          />
        ) : null}
      </View>
      <AppText variant="caption" tone="muted" className="mt-1">
        Helmet prices are sample figures. Your exact total is shown before you confirm a booking.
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
          <AppText variant="caption" className="mt-0.5">
            {owner.type === 'shop' ? 'Rental shop' : 'Individual owner'} · Since {monthYear(owner.memberSince)}
          </AppText>
          <View className="mt-1 flex-row items-center">
            <View
              accessible
              accessibilityLabel={`Owner rating ${owner.rating.toFixed(1)} out of 5`}
              className="flex-row items-center">
              <Star size={13} color={colors.warning.DEFAULT} fill={colors.warning.DEFAULT} />
              <AppText variant="bodySm" weight="bold" className="ml-1">
                {owner.rating.toFixed(1)}
              </AppText>
            </View>
            <AppText variant="bodySm" tone="muted" className="mx-1.5">
              ·
            </AppText>
            <AppText
              variant="bodySm"
              tone="secondary"
              accessibilityLabel={`${owner.completedRentals} completed rentals`}>
              {owner.completedRentals} rentals
            </AppText>
          </View>
        </View>
      </View>

      <AppText variant="caption" tone={owner.isVerified ? 'success' : 'warning'} className="mt-3">
        {owner.isVerified ? 'Identity verified by BairHo' : 'Verification in progress'}
        {owner.responseTime ? ` · Usually replies ${owner.responseTime}` : ''}
      </AppText>

      <SecondaryButton label="Contact owner" leftIcon={MessageCircle} onPress={onContact} className="mt-3" />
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
            {bike.doorstepDelivery ? 'Doorstep delivery by BairHo staff' : 'Pickup only'}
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

export function TermList({
  items,
  tone = 'neutral',
  bare = false,
}: {
  items: readonly TermItem[];
  tone?: 'neutral' | 'safety';
  /** No card frame (for use inside another card, e.g. an Accordion). */
  bare?: boolean;
}) {
  return (
    <View className={bare ? undefined : 'rounded-lg border border-line bg-surface-card px-4'}>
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

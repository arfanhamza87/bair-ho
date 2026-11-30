import { formatBDT } from '@bairho/shared';
import type { ReactElement } from 'react';
import { Pressable, View, type DimensionValue } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PriceTag } from '@/components/ui/PriceTag';
import { Rating } from '@/components/ui/Rating';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { areaLabel, bikeName, type Bike, type BikePricing } from '@/types/bike';
import { cn } from '@/utils/cn';

import { BikeImage } from './BikeImage';

export interface BikeCardProps {
  bike: Bike;
  /** Shown in the detail line, e.g. "Sports". */
  categoryLabel: string;
  /**
   * featured: large photo card for Home.
   * compact: small vertical card for horizontal rows.
   * list: horizontal row for search results.
   */
  variant?: 'featured' | 'compact' | 'list';
  /** Which price is shown as the main price (default: day). */
  priceUnit?: keyof BikePricing;
  onPress?: () => void;
  /** Fixed width, for horizontal carousels. */
  width?: DimensionValue;
  className?: string;
}

const SHORT_UNIT: Record<keyof BikePricing, string> = { hour: 'hr', day: 'day', month: 'mo' };

/** "৳350/hr · ৳45,000/mo": the other rental periods, in one quiet line. */
function otherPrices(pricing: BikePricing, main: keyof BikePricing): string {
  return (['hour', 'day', 'month'] as const)
    .filter((unit) => unit !== main)
    .map((unit) => `${formatBDT(pricing[unit])}/${SHORT_UNIT[unit]}`)
    .join(' · ');
}

export function BikeCard({
  bike,
  categoryLabel,
  variant = 'featured',
  priceUnit = 'day',
  onPress,
  width,
  className,
}: BikeCardProps) {
  const name = bikeName(bike);
  const detail = `${categoryLabel} · ${bike.model.engineCc}cc · ${bike.area.name}`;
  const a11yLabel = `${name}, ${categoryLabel}, ${bike.model.engineCc}cc, ${areaLabel(bike.area)}, ${formatBDT(bike.pricing[priceUnit])} per ${priceUnit}, rated ${bike.rating.toFixed(1)}, ${bike.availability}`;
  const unavailable = bike.availability !== 'available';

  // Width goes on a plain wrapper View: NativeWind does not reliably apply layout
  // styles returned from a Pressable style function when className is also used.
  const sized = (card: ReactElement) => (width !== undefined ? <View style={{ width }}>{card}</View> : card);
  const pressStyle = ({ pressed }: { pressed: boolean }) => ({
    transform: [{ scale: pressed ? 0.985 : 1 }],
  });

  if (variant === 'list') {
    return sized(
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={pressStyle}
        className={cn('flex-row items-center rounded-lg border border-line bg-surface-card p-3', className)}>
        <BikeImage uri={bike.imageUrl} label={name} aspectRatio={1.2} compact className="w-28 rounded-md" />
        <View className="ml-3 flex-1">
          <AppText variant="cardTitle" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
            {detail}
          </AppText>
          <View className="mt-2 flex-row items-center justify-between">
            <PriceTag amount={bike.pricing[priceUnit]} unit={priceUnit} size="sm" />
            {unavailable ? <StatusBadge status={bike.availability} /> : <Rating value={bike.rating} />}
          </View>
        </View>
      </Pressable>,
    );
  }

  if (variant === 'compact') {
    return sized(
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={pressStyle}
        className={cn('overflow-hidden rounded-lg border border-line bg-surface-card', className)}>
        <BikeImage uri={bike.imageUrl} label={name} aspectRatio={4 / 3} compact />
        <View className="p-3">
          <AppText variant="cardTitle" numberOfLines={1}>
            {name}
          </AppText>
          <View className="mt-2 flex-row items-center justify-between">
            <PriceTag amount={bike.pricing[priceUnit]} unit={priceUnit} size="sm" />
            <Rating value={bike.rating} />
          </View>
        </View>
      </Pressable>,
    );
  }

  return sized(
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      style={pressStyle}
      className={cn('overflow-hidden rounded-lg border border-line bg-surface-card', className)}>
      <View>
        <BikeImage uri={bike.imageUrl} label={name} />
        {unavailable ? (
          <View className="absolute left-3 top-3">
            <StatusBadge status={bike.availability} overlay />
          </View>
        ) : null}
      </View>

      <View className="p-4">
        <View className="flex-row items-center">
          <AppText variant="cardTitle" numberOfLines={1} className="flex-1">
            {name}
          </AppText>
          <Rating value={bike.rating} className="ml-3" />
        </View>
        <AppText variant="caption" className="mt-1" numberOfLines={1}>
          {detail}
        </AppText>
        <View className="mt-3 flex-row items-end justify-between">
          <PriceTag amount={bike.pricing[priceUnit]} unit={priceUnit} />
          <AppText variant="caption" tone="muted">
            {otherPrices(bike.pricing, priceUnit)}
          </AppText>
        </View>
      </View>
    </Pressable>,
  );
}

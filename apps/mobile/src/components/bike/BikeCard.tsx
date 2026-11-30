import { formatBDT } from '@bairho/shared';
import { BadgeCheck, MapPin, Truck } from 'lucide-react-native';
import { Pressable, View, type DimensionValue } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PriceTag } from '@/components/ui/PriceTag';
import { Rating } from '@/components/ui/Rating';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { colors } from '@/theme';
import { areaLabel, bikeName, type Bike, type BikePricing } from '@/types/bike';
import { cn } from '@/utils/cn';

import { BikeImage } from './BikeImage';
import { PriceBreakdown } from './PriceBreakdown';

export interface BikeCardProps {
  bike: Bike;
  /** Shown under the name, e.g. "Sports". */
  categoryLabel: string;
  /**
   * featured: large card with hourly/daily/monthly prices (carousels, feeds).
   * compact: small vertical card for horizontal rows.
   * list: horizontal row for search results.
   */
  variant?: 'featured' | 'compact' | 'list';
  onPress?: () => void;
  /** Which price compact/list cards show (default: day). */
  priceUnit?: keyof BikePricing;
  /** Fixed width, for horizontal carousels. */
  width?: DimensionValue;
  className?: string;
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
  const specs = `${categoryLabel} · ${bike.model.engineCc}cc`;
  const a11yLabel = `${name}, ${specs}, ${areaLabel(bike.area)}, ${formatBDT(bike.pricing[priceUnit])} per ${priceUnit}, rated ${bike.rating.toFixed(1)}, ${bike.availability}`;
  const pressStyle = ({ pressed }: { pressed: boolean }) => ({
    width,
    transform: [{ scale: pressed ? 0.985 : 1 }],
  });

  if (variant === 'list') {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        style={pressStyle}
        className={cn('flex-row rounded-lg border border-line bg-surface-card p-3', className)}>
        <BikeImage uri={bike.imageUrl} label={name} aspectRatio={1.1} compact className="w-28 rounded-md" />
        <View className="ml-3 flex-1 justify-between">
          <View>
            <View className="flex-row items-center">
              <AppText variant="cardTitle" numberOfLines={1} className="flex-1">
                {name}
              </AppText>
              {bike.isVerified ? (
                <BadgeCheck size={16} color={colors.success.DEFAULT} style={{ marginLeft: 4 }} />
              ) : null}
            </View>
            <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
              {specs} · {bike.area.name}
            </AppText>
            <Rating value={bike.rating} reviewCount={bike.reviewCount} className="mt-1.5" />
          </View>
          <View className="mt-2 flex-row items-center justify-between">
            <PriceTag amount={bike.pricing[priceUnit]} unit={priceUnit} size="sm" />
            {bike.availability === 'available' ? null : <StatusBadge status={bike.availability} />}
          </View>
        </View>
      </Pressable>
    );
  }

  if (variant === 'compact') {
    return (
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
          <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
            {specs}
          </AppText>
          <View className="mt-2 flex-row items-center justify-between">
            <PriceTag amount={bike.pricing[priceUnit]} unit={priceUnit} size="sm" />
            <Rating value={bike.rating} />
          </View>
        </View>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      style={pressStyle}
      className={cn('overflow-hidden rounded-lg border border-line bg-surface-card', className)}>
      <View>
        <BikeImage uri={bike.imageUrl} label={name} />
        <View className="absolute left-3 right-3 top-3 flex-row items-start justify-between">
          <StatusBadge status={bike.availability} overlay />
          {bike.isVerified ? <StatusBadge status="verified" overlay /> : null}
        </View>
      </View>

      <View className="p-4">
        <View className="flex-row items-center">
          <AppText variant="cardTitle" numberOfLines={1} className="flex-1">
            {name}
          </AppText>
          <Rating value={bike.rating} reviewCount={bike.reviewCount} className="ml-3" />
        </View>
        <AppText variant="caption" className="mt-1">
          {specs} · {bike.year}
        </AppText>

        <View className="mt-2 flex-row items-center">
          <MapPin size={14} color={colors.content.secondary} />
          <AppText variant="caption" className="ml-1 flex-1" numberOfLines={1}>
            {areaLabel(bike.area)}
          </AppText>
          {bike.doorstepDelivery ? (
            <View className="ml-2 flex-row items-center">
              <Truck size={14} color={colors.content.secondary} />
              <AppText variant="caption" className="ml-1">
                Delivery
              </AppText>
            </View>
          ) : null}
        </View>

        <PriceBreakdown pricing={bike.pricing} size="sm" className="mt-4" />
      </View>
    </Pressable>
  );
}

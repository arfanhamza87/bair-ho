import { Star } from 'lucide-react-native';
import { View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface RatingProps {
  /** 0–5 */
  value: number;
  reviewCount?: number;
  /** compact: ★ 4.8 (126). stars: five stars, for reviews and detail pages. */
  variant?: 'compact' | 'stars';
  size?: number;
  className?: string;
}

export function Rating({ value, reviewCount, variant = 'compact', size, className }: RatingProps) {
  const clamped = Math.min(5, Math.max(0, value));
  const label = `Rated ${clamped.toFixed(1)} out of 5${
    reviewCount !== undefined ? `, ${reviewCount} reviews` : ''
  }`;

  if (variant === 'stars') {
    const filled = Math.round(clamped);
    const starSize = size ?? 18;
    return (
      <View accessible accessibilityLabel={label} className={cn('flex-row items-center', className)}>
        {Array.from({ length: 5 }, (_, index) => (
          <Star
            key={index}
            size={starSize}
            color={index < filled ? colors.warning.DEFAULT : colors.content.muted}
            fill={index < filled ? colors.warning.DEFAULT : 'transparent'}
            style={{ marginRight: 2 }}
          />
        ))}
        {reviewCount !== undefined ? (
          <AppText variant="bodySm" tone="secondary" className="ml-2">
            ({reviewCount})
          </AppText>
        ) : null}
      </View>
    );
  }

  return (
    <View accessible accessibilityLabel={label} className={cn('flex-row items-center', className)}>
      <Star size={size ?? 14} color={colors.warning.DEFAULT} fill={colors.warning.DEFAULT} />
      <AppText variant="bodySm" weight="bold" className="ml-1">
        {clamped.toFixed(1)}
      </AppText>
      {reviewCount !== undefined ? (
        <AppText variant="bodySm" tone="secondary" className="ml-1">
          ({reviewCount})
        </AppText>
      ) : null}
    </View>
  );
}

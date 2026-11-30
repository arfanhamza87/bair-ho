import { formatBDT } from '@bairho/shared';
import { View } from 'react-native';

import type { PriceUnit } from '@/types/bike';
import { cn } from '@/utils/cn';

import { AppText, type AppTextVariant } from './AppText';

export interface PriceTagProps {
  /** Amount in whole taka. */
  amount: number;
  unit?: PriceUnit;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const amountVariant: Record<NonNullable<PriceTagProps['size']>, AppTextVariant> = {
  sm: 'cardTitle',
  md: 'price',
  lg: 'heading',
};

/** "৳1,200 /day": price label with a muted unit. */
export function PriceTag({ amount, unit = 'day', size = 'md', className }: PriceTagProps) {
  const formatted = formatBDT(amount);
  return (
    <View
      accessible
      accessibilityLabel={`${formatted} per ${unit}`}
      className={cn('flex-row items-baseline', className)}>
      <AppText variant={amountVariant[size]} weight="extrabold">
        {formatted}
      </AppText>
      <AppText variant={size === 'lg' ? 'body' : 'bodySm'} tone="secondary" className="ml-1">
        /{unit}
      </AppText>
    </View>
  );
}

import { formatBDT } from '@bairho/shared';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import type { BikePricing } from '@/types/bike';
import { cn } from '@/utils/cn';

export interface PriceBreakdownProps {
  pricing: BikePricing;
  /** Highlight one column (default: day). */
  highlight?: keyof BikePricing;
  size?: 'sm' | 'md';
  className?: string;
}

const COLUMNS: { key: keyof BikePricing; label: string }[] = [
  { key: 'hour', label: 'Hour' },
  { key: 'day', label: 'Day' },
  { key: 'month', label: 'Month' },
];

/** Hourly / daily / monthly prices side by side. */
export function PriceBreakdown({
  pricing,
  highlight = 'day',
  size = 'md',
  className,
}: PriceBreakdownProps) {
  return (
    <View
      accessible
      accessibilityLabel={`${formatBDT(pricing.hour)} per hour, ${formatBDT(pricing.day)} per day, ${formatBDT(pricing.month)} per month`}
      className={cn('flex-row rounded-md border border-line bg-surface', className)}>
      {COLUMNS.map((column, index) => {
        const isHighlight = column.key === highlight;
        return (
          <View
            key={column.key}
            className={cn(
              'flex-1 items-center',
              size === 'sm' ? 'py-2' : 'py-3',
              index > 0 && 'border-l border-line',
            )}>
            <AppText variant="overline" tone={isHighlight ? 'accent' : 'muted'}>
              {column.label}
            </AppText>
            <AppText
              variant={size === 'sm' ? 'bodySm' : 'cardTitle'}
              weight="extrabold"
              tone={isHighlight ? 'primary' : 'secondary'}
              className="mt-0.5">
              {formatBDT(pricing[column.key])}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

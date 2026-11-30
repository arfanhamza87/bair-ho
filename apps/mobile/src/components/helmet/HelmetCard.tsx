import { formatBDT } from '@bairho/shared';
import { Minus, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { canAdd, changeQuantity, quantityOf } from '@/features/helmets/selection';
import { colors } from '@/theme';
import { HELMET_CATEGORY_LABEL, HELMET_SIZES, type Helmet, type HelmetSelection, type HelmetSize } from '@/types/helmet';
import { cn } from '@/utils/cn';

import { HelmetIllustration } from './HelmetIllustration';

export interface HelmetCardProps {
  helmet: Helmet;
  selections: readonly HelmetSelection[];
  onChange: (selections: HelmetSelection[]) => void;
}

/** Helmet with size chips and a quantity selector for the chosen size. */
export function HelmetCard({ helmet, selections, onChange }: HelmetCardProps) {
  const firstInStock = HELMET_SIZES.find((size) => helmet.stock[size] > 0) ?? null;
  const preselected = HELMET_SIZES.find((size) => quantityOf(selections, helmet.id, size) > 0);
  const [size, setSize] = useState<HelmetSize | null>(preselected ?? firstInStock);

  const quantity = size ? quantityOf(selections, helmet.id, size) : 0;
  const addable = size ? canAdd(selections, helmet, size) : false;
  const soldOut = firstInStock === null;
  const selectedTotal = HELMET_SIZES.reduce((sum, s) => sum + quantityOf(selections, helmet.id, s), 0);

  return (
    <View
      className={cn(
        'rounded-lg border bg-surface-card p-4',
        selectedTotal > 0 ? 'border-accent' : 'border-line',
        soldOut && 'opacity-50',
      )}>
      <View className="flex-row">
        <View className="h-20 w-20 items-center justify-center rounded-md bg-surface-elevated">
          <HelmetIllustration category={helmet.category} size={64} />
        </View>
        <View className="ml-3 flex-1">
          <AppText variant="cardTitle">{helmet.name}</AppText>
          <AppText variant="caption" className="mt-0.5">
            {HELMET_CATEGORY_LABEL[helmet.category]}
          </AppText>
          <AppText variant="bodySm" weight="bold" className="mt-1">
            {formatBDT(helmet.pricePerDay)}
            <AppText variant="caption"> /day</AppText>
          </AppText>
          <AppText variant="caption" className="mt-1" numberOfLines={2}>
            {helmet.description}
          </AppText>
        </View>
      </View>

      <AppText variant="overline" tone="muted" className="mt-4">
        Size
      </AppText>
      <View className="mt-2 flex-row" style={{ gap: 8 }}>
        {HELMET_SIZES.map((option) => {
          const inStock = helmet.stock[option] > 0;
          const selected = size === option;
          const chosen = quantityOf(selections, helmet.id, option);
          return (
            <Pressable
              key={option}
              onPress={() => setSize(option)}
              disabled={!inStock}
              accessibilityRole="radio"
              accessibilityState={{ selected, disabled: !inStock }}
              accessibilityLabel={`${helmet.name} size ${option}${inStock ? `, ${helmet.stock[option]} available` : ', out of stock'}`}
              className={cn(
                'h-11 flex-1 items-center justify-center rounded-md border',
                selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface',
                !inStock && 'opacity-40',
              )}>
              <AppText variant="bodySm" weight="bold">
                {option}
                {chosen > 0 ? ` ·${chosen}` : ''}
              </AppText>
              {!inStock ? (
                <AppText variant="overline" tone="muted">
                  Out
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      {size && !soldOut ? (
        <View className="mt-4 flex-row items-center justify-between">
          <AppText variant="caption">
            {helmet.stock[size]} in size {size}
          </AppText>
          <View className="flex-row items-center">
            <Pressable
              onPress={() => onChange(changeQuantity(selections, helmet, size, -1))}
              disabled={quantity === 0}
              accessibilityRole="button"
              accessibilityLabel={`Remove one ${helmet.name}, size ${size}`}
              className={cn('h-10 w-10 items-center justify-center rounded-full border border-line-strong', quantity === 0 && 'opacity-30')}>
              <Minus size={18} color={colors.content.DEFAULT} />
            </Pressable>
            <AppText
              variant="cardTitle"
              className="w-10 text-center"
              accessibilityLabel={`${quantity} ${helmet.name} size ${size} selected`}>
              {quantity}
            </AppText>
            <Pressable
              onPress={() => onChange(changeQuantity(selections, helmet, size, 1))}
              disabled={!addable}
              accessibilityRole="button"
              accessibilityLabel={`Add one ${helmet.name}, size ${size}`}
              className={cn('h-10 w-10 items-center justify-center rounded-full bg-accent-strong', !addable && 'opacity-30')}>
              <Plus size={18} color={colors.content.DEFAULT} />
            </Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

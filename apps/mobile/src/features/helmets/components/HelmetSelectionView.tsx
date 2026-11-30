import { formatBDT, REQUIRED_HELMETS } from '@bairho/shared';
import { HardHat } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HelmetCard } from '@/components/helmet/HelmetCard';
import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, FilterChip, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import { HELMET_CATEGORY_LABEL, type Helmet, type HelmetCategory, type HelmetSelection } from '@/types/helmet';

import { dailyTotal, describeSelections, totalQuantity } from '../selection';

export interface HelmetSelectionViewProps {
  helmets: readonly Helmet[];
  selections: readonly HelmetSelection[];
  onChange: (selections: HelmetSelection[]) => void;
  onDone: () => void;
  onBack: () => void;
}

const CATEGORIES: HelmetCategory[] = ['full_face', 'modular', 'open_face'];

export function HelmetSelectionView({ helmets, selections, onChange, onDone, onBack }: HelmetSelectionViewProps) {
  const insets = useSafeAreaInsets();
  const [category, setCategory] = useState<HelmetCategory | null>(null);
  const shown = category ? helmets.filter((helmet) => helmet.category === category) : helmets;
  const total = totalQuantity(selections);
  const remaining = REQUIRED_HELMETS - total;

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 130 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Choose helmets" subtitle="Supplied and sanitised by BairHo" showBack onBack={onBack} />

        <View
          accessible
          accessibilityLabel={`${total} of ${REQUIRED_HELMETS} helmets chosen`}
          className="flex-row items-center rounded-md border border-success/40 bg-success-soft p-3">
          <HardHat size={18} color={colors.success.DEFAULT} />
          <View className="ml-3 flex-1">
            <AppText variant="bodySm" weight="bold" tone="success">
              {total} of {REQUIRED_HELMETS} chosen
            </AppText>
            <AppText variant="caption">Rider and passenger helmets are both required on every ride.</AppText>
          </View>
        </View>

        <View className="mt-4 flex-row flex-wrap" style={{ gap: 8 }}>
          <FilterChip label="All" selected={!category} onPress={() => setCategory(null)} />
          {CATEGORIES.map((item) => (
            <FilterChip
              key={item}
              label={HELMET_CATEGORY_LABEL[item]}
              selected={category === item}
              onPress={() => setCategory(category === item ? null : item)}
            />
          ))}
        </View>

        <View className="mt-4" style={{ gap: 12 }}>
          {shown.map((helmet) => (
            <HelmetCard key={helmet.id} helmet={helmet} selections={selections} onChange={onChange} />
          ))}
        </View>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        {total > 0 ? (
          <AppText variant="caption" numberOfLines={1} className="mb-2">
            {describeSelections(selections, helmets)} · {formatBDT(dailyTotal(selections, helmets))}/day
          </AppText>
        ) : null}
        <PrimaryButton
          label={remaining > 0 ? `Choose ${remaining} more helmet${remaining === 1 ? '' : 's'}` : 'Done'}
          disabled={remaining > 0}
          onPress={onDone}
        />
      </View>
    </View>
  );
}

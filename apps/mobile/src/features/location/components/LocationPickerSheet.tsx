import { Check, MapPin } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, BottomSheet } from '@/components/ui';
import { colors } from '@/theme';
import type { ServiceArea } from '@/types/bike';
import { cn } from '@/utils/cn';

interface LocationPickerSheetProps {
  visible: boolean;
  onClose: () => void;
  areas: readonly ServiceArea[];
  selectedAreaId: string | null;
  onSelect: (areaId: string | null) => void;
}

function AreaRow({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
      className={cn(
        'mb-2 min-h-12 flex-row items-center rounded-md border px-4',
        selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
      )}>
      <MapPin size={16} color={selected ? colors.accent.DEFAULT : colors.content.muted} />
      <AppText weight={selected ? 'bold' : 'medium'} className="ml-3 flex-1">
        {label}
      </AppText>
      {selected ? <Check size={18} color={colors.accent.DEFAULT} /> : null}
    </Pressable>
  );
}

/** Choose the browsing area (grouped by city). GPS location comes with Maps later. */
export function LocationPickerSheet({
  visible,
  onClose,
  areas,
  selectedAreaId,
  onSelect,
}: LocationPickerSheetProps) {
  const cities = [...new Set(areas.map((area) => area.city))];
  const choose = (areaId: string | null) => {
    onSelect(areaId);
    onClose();
  };

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Choose your area"
      subtitle="We will show bikes available near you.">
      <AreaRow label="Anywhere in Bangladesh" selected={selectedAreaId === null} onPress={() => choose(null)} />
      {cities.map((city) => (
        <View key={city} className="mt-3">
          <AppText variant="overline" tone="secondary" className="mb-2">
            {city}
          </AppText>
          {areas
            .filter((area) => area.city === city)
            .map((area) => (
              <AreaRow
                key={area.id}
                label={area.name}
                selected={selectedAreaId === area.id}
                onPress={() => choose(area.id)}
              />
            ))}
        </View>
      ))}
    </BottomSheet>
  );
}

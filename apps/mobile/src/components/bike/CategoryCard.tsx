import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

export interface CategoryCardProps {
  label: string;
  icon: LucideIcon;
  modelCount: number;
  selected?: boolean;
  onPress?: () => void;
  width?: number;
  className?: string;
}

/** Simple category tile: icon, name and number of models. */
export function CategoryCard({
  label,
  icon: Icon,
  modelCount,
  selected = false,
  onPress,
  width = 150,
  className,
}: CategoryCardProps) {
  // Width on a plain wrapper View: NativeWind drops layout styles returned from
  // a Pressable style function when className is also set.
  return (
    <View style={{ width }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={`${label}: ${modelCount} models`}
        style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.97 : 1 }] })}
        className={cn(
          'rounded-lg border p-4',
          selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
          className,
        )}>
        <View className="h-11 w-11 items-center justify-center rounded-full bg-accent-soft">
          <Icon size={21} color={colors.accent.DEFAULT} strokeWidth={2} />
        </View>
        <AppText variant="cardTitle" className="mt-3" numberOfLines={1}>
          {label}
        </AppText>
        <AppText variant="caption" className="mt-0.5">
          {modelCount} models
        </AppText>
      </Pressable>
    </View>
  );
}

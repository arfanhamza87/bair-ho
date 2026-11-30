import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';

export interface CategoryCardProps {
  label: string;
  tagline: string;
  icon: LucideIcon;
  /** Model names in this category, e.g. ["R15 V4", "MT-15"]. */
  models: string[];
  selected?: boolean;
  onPress?: () => void;
  width?: number;
  className?: string;
}

const MAX_MODELS_SHOWN = 3;

/** Category card for horizontal rows: icon, name, tagline and its popular models. */
export function CategoryCard({
  label,
  tagline,
  icon: Icon,
  models,
  selected = false,
  onPress,
  width = 236,
  className,
}: CategoryCardProps) {
  const shown = models.slice(0, MAX_MODELS_SHOWN);
  const more = models.length - shown.length;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${label}: ${models.length} models, including ${shown.join(', ')}`}
      style={({ pressed }) => ({ width, transform: [{ scale: pressed ? 0.98 : 1 }] })}
      className={cn(
        'rounded-lg border p-4',
        selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
        className,
      )}>
      <View className="flex-row items-center justify-between">
        <View
          className={cn(
            'h-12 w-12 items-center justify-center rounded-full',
            selected ? 'bg-accent-strong' : 'bg-accent-soft',
          )}>
          <Icon size={22} color={selected ? colors.content.DEFAULT : colors.accent.DEFAULT} strokeWidth={2} />
        </View>
        <ChevronRight size={18} color={colors.content.muted} />
      </View>

      <AppText variant="cardTitle" className="mt-4">
        {label}
      </AppText>
      <AppText variant="caption" className="mt-0.5" numberOfLines={1}>
        {tagline}
      </AppText>

      <View className="mt-3 flex-row flex-wrap" style={{ gap: 6 }}>
        {shown.map((model) => (
          <View key={model} className="rounded-full bg-surface-elevated px-2.5 py-1">
            <AppText variant="caption" weight="semibold" tone="primary">
              {model}
            </AppText>
          </View>
        ))}
        {more > 0 ? (
          <View className="rounded-full bg-surface-elevated px-2.5 py-1">
            <AppText variant="caption" weight="semibold">
              +{more} more
            </AppText>
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}

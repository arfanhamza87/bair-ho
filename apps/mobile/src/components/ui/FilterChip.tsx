import type { LucideIcon } from 'lucide-react-native';
import { Pressable } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface FilterChipProps {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: LucideIcon;
  /** Icon after the label, e.g. a chevron for chips that open a picker. */
  trailingIcon?: LucideIcon;
  accessibilityHint?: string;
  className?: string;
}

/** Pill-shaped toggle for filters (category, model, sort, area). */
export function FilterChip({
  label,
  selected = false,
  onPress,
  icon: Icon,
  trailingIcon: TrailingIcon,
  accessibilityHint,
  className,
}: FilterChipProps) {
  const iconColor = selected ? colors.content.DEFAULT : colors.content.secondary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      className={cn(
        'min-h-10 flex-row items-center rounded-full border px-4',
        selected ? 'border-accent bg-accent-soft' : 'border-line bg-surface-card',
        className,
      )}>
      {Icon ? <Icon size={15} color={iconColor} style={{ marginRight: 6 }} /> : null}
      <AppText
        variant="bodySm"
        weight={selected ? 'bold' : 'medium'}
        tone={selected ? 'primary' : 'secondary'}>
        {label}
      </AppText>
      {TrailingIcon ? <TrailingIcon size={15} color={iconColor} style={{ marginLeft: 4 }} /> : null}
    </Pressable>
  );
}

import { Pressable, View } from 'react-native';

import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface SegmentOption<T extends string> {
  id: T;
  label: string;
  /** Screen-reader label, e.g. "Cancelled, 1". Defaults to the label. */
  accessibilityLabel?: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

/** Equal-width tabs in a pill, for switching sections of one screen. */
export function SegmentedControl<T extends string>({ options, value, onChange, className }: SegmentedControlProps<T>) {
  return (
    <View accessibilityRole="tablist" className={cn('flex-row rounded-md border border-line bg-surface-card p-1', className)}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.accessibilityLabel ?? option.label}
            className={cn('min-h-10 flex-1 items-center justify-center rounded-sm px-1', selected && 'bg-accent-soft')}>
            <AppText variant="caption" weight={selected ? 'bold' : 'medium'} tone={selected ? 'primary' : 'secondary'} numberOfLines={1}>
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

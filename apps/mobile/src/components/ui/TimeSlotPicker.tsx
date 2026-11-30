import { Pressable, View } from 'react-native';

import { cn } from '@/utils/cn';
import { formatTime } from '@/utils/dates';

import { AppText } from './AppText';

export interface TimeSlotPickerProps {
  /** Selected minute of the day, e.g. 630 = 10:30 AM. */
  value: number | null;
  onChange: (minutes: number) => void;
  /** Inclusive range, in minutes of the day. */
  fromMinutes: number;
  toMinutes: number;
  stepMinutes: number;
  /** Disable individual slots (e.g. times already passed today). */
  isDisabled?: (minutes: number) => boolean;
}

/** Grid of tappable time slots. */
export function TimeSlotPicker({
  value,
  onChange,
  fromMinutes,
  toMinutes,
  stepMinutes,
  isDisabled,
}: TimeSlotPickerProps) {
  const slots: number[] = [];
  for (let m = fromMinutes; m <= toMinutes; m += stepMinutes) slots.push(m);

  return (
    <View className="flex-row flex-wrap" style={{ gap: 8 }}>
      {slots.map((minutes) => {
        const disabled = isDisabled?.(minutes) ?? false;
        const selected = value === minutes;
        const label = formatTime(minutes);
        return (
          <Pressable
            key={minutes}
            onPress={() => onChange(minutes)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected, disabled }}
            style={{ width: '23%' }}
            className={cn(
              'min-h-10 items-center justify-center rounded-md border',
              selected ? 'border-accent bg-accent-strong' : 'border-line bg-surface-card',
              disabled && 'opacity-30',
            )}>
            <AppText variant="caption" weight={selected ? 'bold' : 'semibold'} tone="primary">
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

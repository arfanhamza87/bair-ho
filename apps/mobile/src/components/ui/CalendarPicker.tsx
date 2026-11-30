import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { colors } from '@/theme';
import { cn } from '@/utils/cn';
import {
  addDays,
  formatLongDate,
  isSameDay,
  MONTHS_LONG,
  startOfDay,
  WEEKDAYS_SHORT,
} from '@/utils/dates';

import { AppText } from './AppText';

export interface CalendarPickerProps {
  value: Date | null;
  onChange: (day: Date) => void;
  /** First selectable day (inclusive). */
  minDate: Date;
  /** Last selectable day (inclusive). */
  maxDate: Date;
  /** Shown highlighted but not selected, e.g. the pickup day when choosing return. */
  rangeStart?: Date | null;
}

/** Month grid calendar. Days outside [minDate, maxDate] are disabled. */
export function CalendarPicker({ value, onChange, minDate, maxDate, rangeStart }: CalendarPickerProps) {
  const min = startOfDay(minDate);
  const max = startOfDay(maxDate);
  const initial = value ?? min;
  const [month, setMonth] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1));

  const firstWeekday = month.getDay();
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const canGoBack = month > new Date(min.getFullYear(), min.getMonth(), 1);
  const canGoForward = new Date(month.getFullYear(), month.getMonth() + 1, 1) <= max;
  const today = startOfDay(new Date());

  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between">
        <Pressable
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          disabled={!canGoBack}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          hitSlop={8}
          className={cn('h-10 w-10 items-center justify-center rounded-full bg-surface-card', !canGoBack && 'opacity-30')}>
          <ChevronLeft size={20} color={colors.content.DEFAULT} />
        </Pressable>
        <AppText variant="cardTitle" accessibilityRole="header">
          {MONTHS_LONG[month.getMonth()]} {month.getFullYear()}
        </AppText>
        <Pressable
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          disabled={!canGoForward}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          hitSlop={8}
          className={cn('h-10 w-10 items-center justify-center rounded-full bg-surface-card', !canGoForward && 'opacity-30')}>
          <ChevronRight size={20} color={colors.content.DEFAULT} />
        </Pressable>
      </View>

      <View className="flex-row">
        {WEEKDAYS_SHORT.map((day) => (
          <View key={day} className="flex-1 items-center py-1">
            <AppText variant="caption" tone="muted">
              {day.slice(0, 2)}
            </AppText>
          </View>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {cells.map((day, index) => {
          if (!day) return <View key={`empty-${index}`} style={{ width: `${100 / 7}%` }} className="h-11" />;
          const disabled = day < min || day > max;
          const selected = value ? isSameDay(day, value) : false;
          const isRangeStart = rangeStart ? isSameDay(day, rangeStart) : false;
          const isToday = isSameDay(day, today);
          return (
            <View key={day.toISOString()} style={{ width: `${100 / 7}%` }} className="h-11 items-center justify-center">
              <Pressable
                onPress={() => onChange(day)}
                disabled={disabled}
                accessibilityRole="button"
                accessibilityLabel={formatLongDate(day)}
                accessibilityState={{ selected, disabled }}
                className={cn(
                  'h-10 w-10 items-center justify-center rounded-full',
                  selected && 'bg-accent-strong',
                  !selected && isRangeStart && 'bg-accent-soft',
                  !selected && !isRangeStart && isToday && 'border border-line-strong',
                )}>
                <AppText
                  variant="bodySm"
                  weight={selected ? 'bold' : 'medium'}
                  tone={disabled ? 'muted' : 'primary'}
                  className={disabled ? 'opacity-40' : undefined}>
                  {day.getDate()}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** Convenience: [today, today + days] as calendar bounds. */
export function calendarRange(from: Date, days: number): { minDate: Date; maxDate: Date } {
  return { minDate: startOfDay(from), maxDate: addDays(startOfDay(from), days) };
}

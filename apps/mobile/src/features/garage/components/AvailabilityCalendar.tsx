import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { colors } from '@/theme';
import { cn } from '@/utils/cn';
import { formatLongDate, MONTHS_LONG, startOfDay, WEEKDAYS_SHORT } from '@/utils/dates';

import { dayKey } from '../model';

export type DayState = 'past' | 'booked' | 'blocked' | 'off' | 'available';

export function dayState(day: Date, today: Date, booked: Set<string>, blocked: readonly string[], availableDays: readonly number[]): DayState {
  const key = dayKey(day);
  if (day < today) return 'past';
  if (booked.has(key)) return 'booked';
  if (blocked.includes(key)) return 'blocked';
  if (!availableDays.includes(day.getDay())) return 'off';
  return 'available';
}

const STATE_LABEL: Record<DayState, string> = {
  past: 'past',
  booked: 'booked by a renter',
  blocked: 'blocked by you',
  off: 'not a rental day',
  available: 'available',
};

export interface AvailabilityCalendarProps {
  now: Date;
  /** Days covered by accepted or active bookings (can't be blocked). */
  booked: Set<string>;
  blocked: readonly string[];
  availableDays: readonly number[];
  /** Toggle a day between available and blocked. */
  onToggle: (key: string) => void;
  /** Months ahead the owner can manage (default 3). */
  monthsAhead?: number;
}

/** Month view where owners tap days to block or unblock them. */
export function AvailabilityCalendar({ now, booked, blocked, availableDays, onToggle, monthsAhead = 3 }: AvailabilityCalendarProps) {
  const today = startOfDay(now);
  const first = new Date(today.getFullYear(), today.getMonth(), 1);
  const [offset, setOffset] = useState(0);
  const month = new Date(first.getFullYear(), first.getMonth() + offset, 1);

  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: month.getDay() }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View>
      <View className="mb-3 flex-row items-center justify-between">
        <Pressable
          onPress={() => setOffset(offset - 1)}
          disabled={offset === 0}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          hitSlop={8}
          className={cn('h-10 w-10 items-center justify-center rounded-full bg-surface-elevated', offset === 0 && 'opacity-30')}>
          <ChevronLeft size={20} color={colors.content.DEFAULT} />
        </Pressable>
        <AppText variant="cardTitle" accessibilityRole="header">
          {MONTHS_LONG[month.getMonth()]} {month.getFullYear()}
        </AppText>
        <Pressable
          onPress={() => setOffset(offset + 1)}
          disabled={offset >= monthsAhead}
          accessibilityRole="button"
          accessibilityLabel="Next month"
          hitSlop={8}
          className={cn('h-10 w-10 items-center justify-center rounded-full bg-surface-elevated', offset >= monthsAhead && 'opacity-30')}>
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
          if (!day) return <View key={`empty-${index}`} style={{ width: `${100 / 7}%` }} className="h-12" />;
          const state = dayState(day, today, booked, blocked, availableDays);
          const key = dayKey(day);
          const tappable = state === 'available' || state === 'blocked';
          return (
            <View key={key} style={{ width: `${100 / 7}%` }} className="h-12 items-center justify-center">
              <Pressable
                onPress={() => onToggle(key)}
                disabled={!tappable}
                accessibilityRole="button"
                accessibilityLabel={`${formatLongDate(day)}, ${STATE_LABEL[state]}`}
                accessibilityHint={state === 'available' ? 'Tap to block' : state === 'blocked' ? 'Tap to unblock' : undefined}
                accessibilityState={{ disabled: !tappable, selected: state === 'blocked' }}
                className={cn(
                  'h-10 w-10 items-center justify-center rounded-full',
                  state === 'available' && 'bg-success-soft',
                  state === 'booked' && 'bg-info-soft',
                  state === 'blocked' && 'border border-danger bg-danger-soft',
                )}>
                <AppText
                  variant="bodySm"
                  weight="semibold"
                  tone={state === 'blocked' ? 'danger' : state === 'past' || state === 'off' ? 'muted' : 'primary'}
                  className={cn(state === 'blocked' && 'line-through', (state === 'past' || state === 'off') && 'opacity-50')}>
                  {day.getDate()}
                </AppText>
              </Pressable>
            </View>
          );
        })}
      </View>

      <View className="mt-4 flex-row flex-wrap" style={{ gap: 14 }}>
        <Legend className="bg-success-soft" label="Available" />
        <Legend className="bg-info-soft" label="Booked" />
        <Legend className="border border-danger bg-danger-soft" label="Blocked" />
        <Legend className="bg-surface-elevated" label="Not a rental day" />
      </View>
    </View>
  );
}

function Legend({ className, label }: { className: string; label: string }) {
  return (
    <View className="flex-row items-center">
      <View className={cn('h-3.5 w-3.5 rounded-full', className)} />
      <AppText variant="caption" className="ml-1.5">
        {label}
      </AppText>
    </View>
  );
}

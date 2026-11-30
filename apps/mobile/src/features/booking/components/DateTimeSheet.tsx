import { BOOKING_RULES } from '@bairho/shared';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, BottomSheet, CalendarPicker, PrimaryButton, TimeSlotPicker } from '@/components/ui';
import { formatShortDate, formatTime, minutesOfDay, startOfDay, withMinutes } from '@/utils/dates';

export interface DateTimeSheetProps {
  title: string;
  initial: Date | null;
  minDate: Date;
  maxDate: Date;
  /** Highlighted day (e.g. pickup day while choosing return). */
  rangeStart?: Date | null;
  /** Disable time slots, e.g. times that are too soon. */
  isSlotDisabled?: (day: Date, minutes: number) => boolean;
  onApply: (value: Date) => void;
  onClose: () => void;
}

/** Calendar + time slots in a bottom sheet. Mount only while open. */
export function DateTimeSheet({
  title,
  initial,
  minDate,
  maxDate,
  rangeStart,
  isSlotDisabled,
  onApply,
  onClose,
}: DateTimeSheetProps) {
  const [day, setDay] = useState<Date | null>(initial ? startOfDay(initial) : null);
  const [minutes, setMinutes] = useState<number | null>(initial ? minutesOfDay(initial) : null);

  const slotDisabled = (m: number) => (day ? (isSlotDisabled?.(day, m) ?? false) : true);
  const ready = day !== null && minutes !== null && !slotDisabled(minutes);

  return (
    <BottomSheet
      visible
      onClose={onClose}
      title={title}
      subtitle="Handovers are between 7:00 AM and 10:00 PM."
      footer={
        <PrimaryButton
          label={ready ? `Set ${formatShortDate(day!)} · ${formatTime(minutes!)}` : 'Choose a date and time'}
          disabled={!ready}
          onPress={() => onApply(withMinutes(day!, minutes!))}
        />
      }>
      <CalendarPicker
        value={day}
        onChange={(next) => {
          setDay(next);
          if (minutes !== null && isSlotDisabled?.(next, minutes)) setMinutes(null);
        }}
        minDate={minDate}
        maxDate={maxDate}
        rangeStart={rangeStart}
      />
      <View className="mb-4 mt-5">
        <AppText variant="cardTitle" className="mb-3">
          Time
        </AppText>
        {day ? (
          <TimeSlotPicker
            value={minutes}
            onChange={setMinutes}
            fromMinutes={BOOKING_RULES.openHour * 60}
            toMinutes={BOOKING_RULES.closeHour * 60}
            stepMinutes={BOOKING_RULES.slotMinutes}
            isDisabled={slotDisabled}
          />
        ) : (
          <AppText variant="bodySm" tone="secondary">
            Choose a date first.
          </AppText>
        )}
      </View>
    </BottomSheet>
  );
}

import { formatBDT } from '@bairho/shared';
import { Pressable, View } from 'react-native';

import { BikeImage } from '@/components/bike/BikeImage';
import { AppText, StatusBadge, type BadgeStatus } from '@/components/ui';
import { bikeName, type Bike } from '@/types/bike';
import { formatShortDate, formatTime, minutesOfDay } from '@/utils/dates';

import type { BookingTab, StoredBooking } from '../model';

export const STATUS_BADGE: Record<BookingTab, { status: BadgeStatus; label: string }> = {
  upcoming: { status: 'confirmed', label: 'Upcoming' },
  active: { status: 'active', label: 'On trip' },
  completed: { status: 'completed', label: 'Completed' },
  cancelled: { status: 'cancelled', label: 'Cancelled' },
};

/** "Thu, 3 Dec, 10:00 AM → Sat, 5 Dec, 10:00 AM" */
export function formatRange(pickupAt: string, returnAt: string): string {
  const from = new Date(pickupAt);
  const to = new Date(returnAt);
  const fromText = `${formatShortDate(from)}, ${formatTime(minutesOfDay(from))}`;
  const sameDay = from.toDateString() === to.toDateString();
  const toText = sameDay ? formatTime(minutesOfDay(to)) : `${formatShortDate(to)}, ${formatTime(minutesOfDay(to))}`;
  return `${fromText} → ${toText}`;
}

export interface BookingCardProps {
  booking: StoredBooking;
  bike: Bike | undefined;
  status: BookingTab;
  onPress: () => void;
}

export function BookingCard({ booking, bike, status, onPress }: BookingCardProps) {
  const name = bike ? bikeName(bike) : 'Bike no longer listed';
  const badge = STATUS_BADGE[status];
  const range = formatRange(booking.pickupAt, booking.returnAt);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${name}, ${badge.label}, ${range}, total ${formatBDT(booking.quote.totalPayable)}`}
      style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      className="flex-row rounded-lg border border-line bg-surface-card p-3">
      <View style={{ width: 96 }}>
        <BikeImage uri={bike?.imageUrl} label={name} aspectRatio={1} compact className="rounded-md" />
      </View>
      <View className="ml-3 flex-1 justify-between">
        <View>
          <View className="flex-row items-start justify-between">
            <AppText variant="cardTitle" numberOfLines={1} className="mr-2 flex-1">
              {name}
            </AppText>
            {booking.sample ? (
              <AppText variant="caption" tone="muted">
                Sample
              </AppText>
            ) : null}
          </View>
          <AppText variant="caption" className="mt-1" numberOfLines={2}>
            {range}
          </AppText>
        </View>
        <View className="mt-2 flex-row items-center justify-between">
          <StatusBadge status={badge.status} label={badge.label} />
          <AppText variant="bodySm" weight="bold">
            {formatBDT(booking.quote.totalPayable)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

import { CalendarDays } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { AppText, EmptyState } from '@/components/ui';
import type { Bike } from '@/types/bike';
import { cn } from '@/utils/cn';

import { BOOKING_TABS, bookingsForTab, type BookingTab, type StoredBooking } from '../model';
import { BookingCard } from './BookingCard';

const EMPTY_MESSAGE: Record<BookingTab, string> = {
  upcoming: 'Bikes you book will show here until pickup.',
  active: 'A booking moves here while you have the bike.',
  completed: 'Finished rentals show here, ready for your review.',
  cancelled: 'Cancelled bookings show here.',
};

export interface MyBookingsViewProps {
  bookings: readonly StoredBooking[];
  bikes: readonly Bike[];
  now: Date;
  tab: BookingTab;
  onChangeTab: (tab: BookingTab) => void;
  onOpenBooking: (id: string) => void;
  onExplore: () => void;
}

/** Bookings grouped into Upcoming / Active / Completed / Cancelled tabs. */
export function MyBookingsView({ bookings, bikes, now, tab, onChangeTab, onOpenBooking, onExplore }: MyBookingsViewProps) {
  const list = bookingsForTab(bookings, tab, now);
  return (
    <View className="flex-1">
      <View accessibilityRole="tablist" className="mt-5 flex-row rounded-md border border-line bg-surface-card p-1">
        {BOOKING_TABS.map((item) => {
          const selected = item.id === tab;
          const count = bookingsForTab(bookings, item.id, now).length;
          return (
            <Pressable
              key={item.id}
              onPress={() => onChangeTab(item.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`${item.label}, ${count}`}
              className={cn('min-h-10 flex-1 items-center justify-center rounded-sm', selected && 'bg-accent-soft')}>
              <AppText variant="caption" weight={selected ? 'bold' : 'medium'} tone={selected ? 'primary' : 'secondary'}>
                {item.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>

      {list.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={`No ${tab} bookings`}
          message={EMPTY_MESSAGE[tab]}
          actionLabel={tab === 'upcoming' ? 'Find a bike' : undefined}
          onAction={tab === 'upcoming' ? onExplore : undefined}
        />
      ) : (
        <View className="mt-4 gap-3">
          {list.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              bike={bikes.find((bike) => bike.id === booking.bikeId)}
              status={tab}
              onPress={() => onOpenBooking(booking.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

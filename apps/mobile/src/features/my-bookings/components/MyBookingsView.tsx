import { CalendarDays } from 'lucide-react-native';
import { View } from 'react-native';

import { EmptyState, SegmentedControl } from '@/components/ui';
import type { Bike } from '@/types/bike';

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
      <SegmentedControl
        className="mt-5"
        value={tab}
        onChange={onChangeTab}
        options={BOOKING_TABS.map((item) => ({
          ...item,
          accessibilityLabel: `${item.label}, ${bookingsForTab(bookings, item.id, now).length}`,
        }))}
      />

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

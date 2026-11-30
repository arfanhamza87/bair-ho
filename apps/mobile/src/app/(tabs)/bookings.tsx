import { AppText, EmptyState, Screen } from '@/components/ui';

export default function BookingsScreen() {
  return (
    <Screen>
      <AppText variant="headline">Bookings</AppText>
      <EmptyState
        icon="calendar-outline"
        title="No bookings yet"
        message="Your upcoming and past rentals will show up here."
      />
    </Screen>
  );
}

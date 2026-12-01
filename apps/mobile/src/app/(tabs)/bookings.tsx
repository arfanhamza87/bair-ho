import { router } from 'expo-router';
import { CalendarDays } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, ErrorState, LoadingSkeleton, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useBikes } from '@/features/bikes/hooks';
import { useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { MyBookingsView } from '@/features/my-bookings/components/MyBookingsView';
import type { BookingTab } from '@/features/my-bookings/model';

export default function BookingsScreen() {
  const { session } = useAuth();
  const { bookings, ready } = useMyBookings();
  const bikes = useBikes();
  const [tab, setTab] = useState<BookingTab>('upcoming');

  return (
    <Screen>
      <AppText variant="heading">My bookings</AppText>
      {session && bikes.isError ? (
        <ErrorState title="Couldn't load your bookings" onRetry={() => bikes.refetch()} />
      ) : session && (bikes.isLoading || !ready) ? (
        <View className="mt-4 gap-3" accessibilityLabel="Loading bookings">
          {[0, 1, 2].map((key) => (
            <LoadingSkeleton key={key} height={110} radius={16} />
          ))}
        </View>
      ) : session ? (
        <MyBookingsView
          bookings={bookings}
          bikes={bikes.data ?? []}
          now={new Date()}
          tab={tab}
          onChangeTab={setTab}
          onOpenBooking={(id) => router.push({ pathname: '/my-bookings/[id]', params: { id } })}
          onExplore={() => router.navigate('/explore')}
        />
      ) : (
        <SignInPrompt
          icon={CalendarDays}
          title="Sign in to see your bookings"
          message="Your upcoming and past rentals will show up here once you sign in."
        />
      )}
    </Screen>
  );
}

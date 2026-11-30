import { Stack } from 'expo-router';

import { BookingDraftProvider } from '@/features/booking/BookingDraftProvider';
import { colors } from '@/theme';

/** Booking flow: form → helmets → review → safety agreement → success, sharing one in-memory draft. */
export default function BookingLayout() {
  return (
    <BookingDraftProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surface.DEFAULT },
        }}>
        <Stack.Screen name="[bikeId]" />
        <Stack.Screen name="helmets" />
        <Stack.Screen name="review" />
        <Stack.Screen name="agreement" />
        <Stack.Screen name="success" options={{ gestureEnabled: false, animation: 'fade' }} />
      </Stack>
    </BookingDraftProvider>
  );
}

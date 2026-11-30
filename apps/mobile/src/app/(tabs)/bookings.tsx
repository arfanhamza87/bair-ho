import { AppText, EmptyState, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';

export default function BookingsScreen() {
  const { session } = useAuth();
  return (
    <Screen>
      <AppText variant="headline">Bookings</AppText>
      {session ? (
        <EmptyState
          icon="calendar-outline"
          title="No bookings yet"
          message="Your upcoming and past rentals will show up here."
        />
      ) : (
        <SignInPrompt
          icon="calendar-outline"
          title="Sign in to see your bookings"
          message="Your upcoming and past rentals will show up here once you sign in."
        />
      )}
    </Screen>
  );
}

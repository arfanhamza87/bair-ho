import { CalendarDays } from 'lucide-react-native';

import { AppText, EmptyState, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';

export default function BookingsScreen() {
  const { session } = useAuth();
  return (
    <Screen>
      <AppText variant="heading">Bookings</AppText>
      {session ? (
        <EmptyState
          icon={CalendarDays}
          title="No bookings yet"
          message="Your upcoming and past rentals will show up here."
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

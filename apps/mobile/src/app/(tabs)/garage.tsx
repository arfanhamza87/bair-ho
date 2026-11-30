import { AppText, EmptyState, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';

export default function GarageScreen() {
  const { session } = useAuth();
  return (
    <Screen>
      <AppText variant="headline">My Garage</AppText>
      {session ? (
        <EmptyState
          icon="key-outline"
          title="List your motorcycle"
          message="Earn from your bike when you are not riding it. Listing opens soon."
        />
      ) : (
        <SignInPrompt
          icon="key-outline"
          title="Earn from your motorcycle"
          message="Sign in to list your bike and manage rental requests."
        />
      )}
    </Screen>
  );
}

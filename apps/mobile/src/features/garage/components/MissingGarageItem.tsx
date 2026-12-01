import { router } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, LoadingScreen, Screen } from '@/components/ui';

/** Loading placeholder, or "not found" for a garage bike or request. */
export function MissingGarageItem({ ready, what }: { ready: boolean; what: 'Bike' | 'Request' }) {
  if (!ready) return <LoadingScreen />;
  return (
    <Screen>
      <EmptyState
        icon={CircleAlert}
        title={`${what} not found`}
        message="It may belong to another account, or it can't be managed yet."
        actionLabel="My Garage"
        onAction={() => router.replace('/list-bike')}
      />
    </Screen>
  );
}

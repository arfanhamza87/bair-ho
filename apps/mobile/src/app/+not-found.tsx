import { router, Stack } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';

import { EmptyState, Screen } from '@/components/ui';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <Screen scroll={false}>
        <EmptyState
          icon={CircleAlert}
          title="Page not found"
          message="The screen you are looking for does not exist."
          actionLabel="Go to Explore"
          onAction={() => router.replace('/')}
        />
      </Screen>
    </>
  );
}

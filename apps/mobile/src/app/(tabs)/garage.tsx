import { AppText, EmptyState, Screen } from '@/components/ui';

export default function GarageScreen() {
  return (
    <Screen>
      <AppText variant="headline">My Garage</AppText>
      <EmptyState
        icon="key-outline"
        title="List your motorcycle"
        message="Earn from your bike when you are not riding it. Listing opens soon."
      />
    </Screen>
  );
}

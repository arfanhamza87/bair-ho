import { AppText, EmptyState, Screen } from '@/components/ui';

export default function ProfileScreen() {
  return (
    <Screen>
      <AppText variant="headline">Profile</AppText>
      <EmptyState
        icon="person-circle-outline"
        title="You are not signed in"
        message="Sign-in and identity verification will be available here."
      />
    </Screen>
  );
}

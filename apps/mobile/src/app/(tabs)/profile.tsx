import { formatBDPhone } from '@bairho/shared';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { AppText, Button, Screen } from '@/components/ui';
import { signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { useMyProfile } from '@/features/profile/hooks';

export default function ProfileScreen() {
  const { session } = useAuth();
  const { data: profile } = useMyProfile();
  const [signingOut, setSigningOut] = useState(false);

  if (!session) {
    return (
      <Screen>
        <AppText variant="headline">Profile</AppText>
        <SignInPrompt
          icon="person-circle-outline"
          title="Sign in to your account"
          message="Sign in with your mobile number to book bikes or list your own."
        />
      </Screen>
    );
  }

  const name = profile?.full_name ?? '';
  const phone = profile?.phone ?? session.user.phone ?? '';
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } catch {
      Alert.alert('Sign out failed', 'Please check your connection and try again.');
      setSigningOut(false);
    }
  }

  return (
    <Screen>
      <AppText variant="headline">Profile</AppText>

      <View className="mt-6 flex-row items-center rounded-lg bg-ink-0 p-5">
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className="mr-4 h-16 w-16 items-center justify-center rounded-full bg-primary-600">
          <AppText variant="headline" className="text-ink-0">
            {initial}
          </AppText>
        </View>
        <View className="flex-1">
          <AppText variant="title" numberOfLines={1}>
            {name}
          </AppText>
          {phone ? (
            <AppText className="mt-1 text-ink-500">{formatBDPhone(phone)}</AppText>
          ) : null}
        </View>
      </View>

      <View className="mt-auto pt-8">
        <Button
          variant="secondary"
          label="Sign out"
          onPress={handleSignOut}
          loading={signingOut}
        />
      </View>
    </Screen>
  );
}

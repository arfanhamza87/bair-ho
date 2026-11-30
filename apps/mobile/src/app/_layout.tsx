import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { EmptyState, Screen } from '@/components/ui';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { isProfileComplete } from '@/features/profile/utils';
import { queryClient } from '@/lib/query-client';
import { colors } from '@/theme';

// Keep the splash screen up until we know whether the user is signed in.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}

/**
 * Route access rules (Expo Router `Stack.Protected`):
 * - Guests can browse the tabs; screens needing an account show a sign-in prompt.
 * - Sign-in screens exist only while signed out.
 * - A signed-in user without a name is sent to complete-profile before anything else.
 */
function RootNavigator() {
  const { session, isLoading } = useAuth();
  const profile = useMyProfile();

  const signedIn = Boolean(session);
  const ready = !isLoading && !(signedIn && profile.isPending);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null; // splash screen still visible

  if (signedIn && profile.isError) {
    return (
      <Screen scroll={false}>
        <EmptyState
          icon="cloud-offline-outline"
          title="Couldn't load your account"
          message="Check your internet connection and try again."
          actionLabel="Try again"
          onAction={() => profile.refetch()}
        />
      </Screen>
    );
  }

  const needsProfile = signedIn && !isProfileComplete(profile.data);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.ink[50] },
      }}>
      <Stack.Protected guard={!needsProfile}>
        <Stack.Screen name="(tabs)" />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" options={{ presentation: 'modal' }} />
      </Stack.Protected>
      <Stack.Protected guard={needsProfile}>
        <Stack.Screen name="complete-profile" options={{ gestureEnabled: false }} />
      </Stack.Protected>
    </Stack>
  );
}

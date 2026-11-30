import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { CloudOff } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { AnimatedSplash } from '@/components/splash/AnimatedSplash';
import { EmptyState, Screen } from '@/components/ui';
import { isDev } from '@/config/env';
import { PreferencesProvider } from '@/features/account/PreferencesProvider';
import { AuthProvider, useAuth } from '@/features/auth/AuthProvider';
import { GarageProvider } from '@/features/garage/GarageProvider';
import { OwnerProvider } from '@/features/listing/OwnerProvider';
import { LocationProvider } from '@/features/location/LocationProvider';
import { BookingsProvider } from '@/features/my-bookings/BookingsProvider';
import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingProvider';
import { VerificationProvider } from '@/features/verification/VerificationProvider';
import { WishlistProvider } from '@/features/wishlist/WishlistProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { isProfileComplete } from '@/features/profile/utils';
import { useAppFonts } from '@/hooks/useAppFonts';
import { queryClient } from '@/lib/query-client';
import { colors } from '@/theme';

/** Minimum time the branded splash stays up, so its animation can play. */
const MIN_SPLASH_MS = 1400;

// Keep the native (plain dark) splash up until the brand font has loaded.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <OnboardingProvider>
          <LocationProvider>
            <WishlistProvider>
              <VerificationProvider>
                <BookingsProvider>
                  <PreferencesProvider>
                    <OwnerProvider>
                      <GarageProvider>
                        <StatusBar style="light" />
                        <RootNavigator />
                      </GarageProvider>
                    </OwnerProvider>
                  </PreferencesProvider>
                </BookingsProvider>
              </VerificationProvider>
            </WishlistProvider>
          </LocationProvider>
        </OnboardingProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

/**
 * Route access rules (Expo Router `Stack.Protected`):
 * - First launch (signed out, onboarding not completed on this device): onboarding only.
 * - Guests can browse the tabs; screens needing an account show a sign-in prompt.
 * - Welcome / log in / register screens exist only while signed out, plus during the
 *   sign-in flow (until the user leaves the verification-success screen).
 * - A signed-in user without a name is sent to complete-profile before anything else.
 * - The design showcase exists only in development builds.
 */
function RootNavigator() {
  const { ready: fontsReady } = useAppFonts();
  const { session, isLoading: authLoading, flowActive } = useAuth();
  const onboarding = useOnboarding();
  const profile = useMyProfile();

  const [minTimeElapsed, setMinTimeElapsed] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);
  const [bootstrapped, setBootstrapped] = useState(false);
  const hideSplash = useCallback(() => setSplashVisible(false), []);

  const signedIn = Boolean(session);
  const initialDataReady =
    !authLoading && !onboarding.isLoading && !(signedIn && profile.isPending);

  useEffect(() => {
    if (!fontsReady) return;
    // Fonts ready: swap the native splash for the animated one.
    SplashScreen.hideAsync();
    const timer = setTimeout(() => setMinTimeElapsed(true), MIN_SPLASH_MS);
    return () => clearTimeout(timer);
  }, [fontsReady]);

  // Only the FIRST load gates rendering. Later reloads (e.g. the profile right after
  // sign-in) must not unmount the navigator, or the user would lose their place.
  // (Adjusting state during render is React's recommended pattern for this.)
  if (initialDataReady && !bootstrapped) setBootstrapped(true);

  if (!fontsReady) return null; // native splash still visible

  const appReady = bootstrapped || initialDataReady;
  const showOnboarding = !signedIn && !onboarding.completed;
  // Only decide "needs a name" once the profile has actually loaded.
  const needsProfile = signedIn && profile.isSuccess && !isProfileComplete(profile.data);
  // Auth screens stay open during the sign-in flow (success screen) until the user continues.
  const authScreensOpen = !signedIn || flowActive;

  return (
    <View className="flex-1 bg-surface">
      {!appReady ? null : signedIn && profile.isError && !profile.data && !flowActive ? (
        <Screen scroll={false}>
          <EmptyState
            icon={CloudOff}
            title="Couldn't load your account"
            message="Check your internet connection and try again."
            actionLabel="Try again"
            onAction={() => profile.refetch()}
          />
        </Screen>
      ) : (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.surface.DEFAULT },
          }}>
          <Stack.Protected guard={!needsProfile && !showOnboarding}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="bike/[id]" />
            <Stack.Screen name="notifications" />
            <Stack.Screen name="booking" />
            <Stack.Screen name="verification" />
            <Stack.Screen name="verification/[step]" />
            <Stack.Screen name="verification/preview" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="my-bookings/[id]" />
            <Stack.Screen name="wishlist" />
            <Stack.Screen name="reviews" />
            <Stack.Screen name="reviews/write" />
            <Stack.Screen name="personal-info" />
            <Stack.Screen name="settings" />
            <Stack.Screen name="help" />
            <Stack.Screen name="list/owner" />
            <Stack.Screen name="list/[step]" />
            <Stack.Screen name="list/submitted" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="my-listings/[id]" />
            <Stack.Screen name="garage/[id]" />
            <Stack.Screen name="garage/pricing" />
            <Stack.Screen name="garage/edit" />
            <Stack.Screen name="garage/availability" />
            <Stack.Screen name="garage/request" />
          </Stack.Protected>
          <Stack.Protected guard={showOnboarding}>
            <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
          </Stack.Protected>
          <Stack.Protected guard={authScreensOpen}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>
          <Stack.Protected guard={needsProfile && !flowActive}>
            <Stack.Screen name="complete-profile" options={{ gestureEnabled: false }} />
          </Stack.Protected>
          <Stack.Protected guard={isDev && !needsProfile && !showOnboarding}>
            <Stack.Screen name="showcase" />
          </Stack.Protected>
        </Stack>
      )}

      {splashVisible ? (
        <AnimatedSplash done={appReady && minTimeElapsed} onFinished={hideSplash} />
      ) : null}
    </View>
  );
}

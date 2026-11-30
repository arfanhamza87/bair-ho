import { Stack } from 'expo-router';

import { colors } from '@/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerTitle: '',
        headerShadowVisible: false,
        headerTintColor: colors.ink[900],
        headerStyle: { backgroundColor: colors.ink[50] },
        contentStyle: { backgroundColor: colors.ink[50] },
      }}>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="verify-otp" />
    </Stack>
  );
}

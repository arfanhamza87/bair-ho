import { useLocalSearchParams } from 'expo-router';
import { ArrowRight, Check } from 'lucide-react-native';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, PrimaryButton } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { useMyProfile } from '@/features/profile/hooks';
import { colors } from '@/theme';

type Outcome = 'login' | 'registered' | 'existing';

const COPY: Record<Outcome, { title: string; message: string }> = {
  registered: {
    title: 'Account created',
    message: 'Your number is verified. Next, verify your driving licence before your first ride.',
  },
  existing: {
    title: 'Welcome back',
    message: 'This number already had an account, so we signed you in. Your details are unchanged.',
  },
  login: {
    title: 'You are signed in',
    message: 'Your number is verified. Good to see you again.',
  },
};

/** Verification success: shown after a correct code, before entering the app. */
export default function VerifiedScreen() {
  const { outcome = 'login' } = useLocalSearchParams<{ outcome?: Outcome }>();
  const { endFlow } = useAuth();
  const { data: profile } = useMyProfile();
  const reduceMotion = useReducedMotion();

  const scale = useSharedValue(reduceMotion ? 1 : 0.6);
  const opacity = useSharedValue(0);

  useEffect(() => {
    const ease = Easing.out(Easing.back(1.6));
    opacity.set(withTiming(1, { duration: 300 }));
    if (!reduceMotion) scale.set(withDelay(50, withTiming(1, { duration: 450, easing: ease })));
  }, [opacity, reduceMotion, scale]);

  const badgeStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ scale: scale.get() }],
  }));

  const copy = COPY[outcome] ?? COPY.login;
  const firstName = profile?.full_name?.trim().split(/\s+/)[0];

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface px-5">
      <View className="flex-1 items-center justify-center">
        <Animated.View style={badgeStyle}>
          <View className="h-32 w-32 items-center justify-center rounded-full border border-success bg-success-soft">
            <View className="h-20 w-20 items-center justify-center rounded-full bg-success">
              <Check size={44} color={colors.content.DEFAULT} strokeWidth={3} />
            </View>
          </View>
        </Animated.View>

        <AppText variant="display" className="mt-10 text-center" accessibilityLiveRegion="polite">
          {copy.title}
        </AppText>
        {firstName ? (
          <AppText variant="section" tone="secondary" className="mt-2 text-center">
            Hi, {firstName}
          </AppText>
        ) : null}
        <AppText variant="bodyLg" tone="secondary" className="mt-4 max-w-sm text-center">
          {copy.message}
        </AppText>
      </View>

      <View className="pb-4">
        <PrimaryButton label="Start exploring" rightIcon={ArrowRight} onPress={endFlow} />
      </View>
    </SafeAreaView>
  );
}

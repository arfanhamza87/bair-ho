import { router } from 'expo-router';
import { BadgeCheck, HardHat, Motorbike, UserPlus, Wallet } from 'lucide-react-native';
import { useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BrandLogo, Button, PrimaryButton, SecondaryButton } from '@/components/ui';
import { OnboardingArt } from '@/features/onboarding/components/OnboardingArt';

const WELCOME_HIGHLIGHTS = [
  { icon: BadgeCheck, label: 'Verified bikes' },
  { icon: HardHat, label: 'Helmets included' },
  { icon: Wallet, label: 'Earn as an owner' },
] as const;

/** Authentication welcome: entry point after onboarding. */
export default function WelcomeScreen() {
  const { width, height } = useWindowDimensions();
  const artSize = Math.min(width * 0.6, height * 0.28, 300);

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface px-5">
      <View className="pt-4">
        <BrandLogo size="sm" />
      </View>

      <View className="flex-1 items-center justify-center">
        <OnboardingArt icon={Motorbike} highlights={WELCOME_HIGHLIGHTS} size={artSize} />
      </View>

      <AppText variant="display">Ready to ride?</AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-3">
        Create an account with your mobile number to book bikes or list your own. You can also
        look around first.
      </AppText>

      <View className="pb-2 pt-8">
        <PrimaryButton
          label="Create account"
          leftIcon={UserPlus}
          onPress={() => router.push('/register')}
        />
        <SecondaryButton label="Log in" className="mt-3" onPress={() => router.push('/sign-in')} />
        <Button
          variant="ghost"
          label="Browse as guest"
          className="mt-1"
          onPress={() => router.replace('/')}
        />
      </View>
    </SafeAreaView>
  );
}

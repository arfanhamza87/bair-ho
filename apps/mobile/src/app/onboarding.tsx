import { router } from 'expo-router';

import { OnboardingCarousel } from '@/features/onboarding/components/OnboardingCarousel';
import { useOnboarding } from '@/features/onboarding/OnboardingProvider';

export default function OnboardingScreen() {
  const { complete } = useOnboarding();

  function finish() {
    // Go to the welcome screen first, then mark onboarding done (saved on this device only).
    router.replace('/welcome');
    void complete();
  }

  return <OnboardingCarousel onFinish={finish} />;
}

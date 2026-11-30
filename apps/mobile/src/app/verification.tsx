import { router } from 'expo-router';
import { ShieldCheck } from 'lucide-react-native';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { Screen } from '@/components/ui';
import { isDev } from '@/config/env';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { VerificationOverviewView } from '@/features/verification/components/VerificationViews';
import { useVerification } from '@/features/verification/VerificationProvider';

const goBack = () => (router.canGoBack() ? router.back() : router.replace('/profile'));

export default function VerificationScreen() {
  const { session } = useAuth();
  const verification = useVerification();

  if (!session) {
    return (
      <Screen>
        <CustomHeader title="Identity verification" showBack onBack={goBack} />
        <SignInPrompt icon={ShieldCheck} title="Sign in to verify" message="Sign in with your mobile number to verify your identity." />
      </Screen>
    );
  }

  return (
    <VerificationOverviewView
      state={verification.state}
      onOpenStep={(step) => router.push({ pathname: '/verification/[step]', params: { step } })}
      onSubmit={verification.submit}
      onBack={goBack}
      devTools={
        isDev
          ? {
              onApprove: verification.simulateApprove,
              onReject: () => verification.simulateReject('The licence photo is blurry. Please retake it in good light.'),
              onReset: verification.reset,
            }
          : undefined
      }
    />
  );
}

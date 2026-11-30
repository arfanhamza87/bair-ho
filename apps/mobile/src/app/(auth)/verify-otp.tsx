import { formatBDPhone, otpSchema } from '@bairho/shared';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { CircleAlert } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, EmptyState, OtpInput, PrimaryButton, Screen } from '@/components/ui';
import { sendOtp, verifyOtp } from '@/features/auth/api';
import { useAuth } from '@/features/auth/AuthProvider';
import { getAuthErrorMessage } from '@/features/auth/errors';
import { saveRememberMe } from '@/features/auth/remember-me';
import { applyRegistrationDetails } from '@/features/profile/api';
import { profileKeys } from '@/features/profile/hooks';

const RESEND_SECONDS = 60;

type Params = {
  phone?: string;
  mode?: 'login' | 'register';
  remember?: '0' | '1';
  name?: string;
  email?: string;
};

export default function VerifyOtpScreen() {
  const { phone, mode = 'login', remember = '1', name, email } = useLocalSearchParams<Params>();
  const { beginFlow, endFlow } = useAuth();
  const queryClient = useQueryClient();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);

  if (!phone) {
    return (
      <Screen edges={['bottom']} scroll={false}>
        <EmptyState
          icon={CircleAlert}
          title="Phone number missing"
          message="Please enter your mobile number again."
          actionLabel="Go back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  async function handleVerify(value: string) {
    const parsed = otpSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter the 6-digit code');
      return;
    }
    setError(null);
    setVerifying(true);
    // Keep the auth screens open after sign-in so we can show the success screen.
    beginFlow();
    try {
      const userId = await verifyOtp(phone!, parsed.data);
      await saveRememberMe(mode === 'register' || remember === '1');

      let outcome: 'login' | 'registered' | 'existing' = 'login';
      if (mode === 'register' && name) {
        try {
          const result = await applyRegistrationDetails(userId, {
            full_name: name,
            email: email || null,
          });
          queryClient.setQueryData(profileKeys.mine(userId), result.profile);
          outcome = result.isExistingAccount ? 'existing' : 'registered';
        } catch {
          // Non-fatal: the user is signed in; the name screen will ask again.
          outcome = 'registered';
        }
      }
      router.replace({ pathname: '/verified', params: { outcome } });
    } catch (err) {
      endFlow();
      setError(getAuthErrorMessage(err));
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      await sendOtp(phone!, { createUser: mode === 'register' });
      setCode('');
      setSecondsLeft(RESEND_SECONDS);
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setResending(false);
    }
  }

  return (
    <Screen edges={['bottom']}>
      <AppText variant="heading">Enter the code</AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        We sent a 6-digit code to{' '}
        <AppText variant="bodyLg" weight="semibold">
          {formatBDPhone(phone)}
        </AppText>
      </AppText>

      <OtpInput
        className="mt-8"
        value={code}
        onChangeText={(digits) => {
          setCode(digits);
          if (error) setError(null);
        }}
        onComplete={(digits) => {
          if (!verifying) handleVerify(digits);
        }}
        error={error}
        editable={!verifying}
        autoFocus
      />

      <View className="mt-6 flex-row items-center justify-center">
        {secondsLeft > 0 ? (
          <AppText tone="secondary">Resend code in {secondsLeft}s</AppText>
        ) : (
          <Button variant="ghost" label="Resend code" onPress={handleResend} loading={resending} />
        )}
      </View>

      <View className="mt-auto pt-8">
        <PrimaryButton label="Verify" onPress={() => handleVerify(code)} loading={verifying} />
        <Button
          variant="ghost"
          label="Change number"
          className="mt-2"
          onPress={() => router.back()}
          disabled={verifying}
        />
      </View>
    </Screen>
  );
}

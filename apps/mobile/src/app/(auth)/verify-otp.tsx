import { formatBDPhone, otpSchema } from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, EmptyState, Screen, TextField } from '@/components/ui';
import { sendOtp, verifyOtp } from '@/features/auth/api';
import { getAuthErrorMessage } from '@/features/auth/errors';

const RESEND_SECONDS = 60;

export default function VerifyOtpScreen() {
  const { phone } = useLocalSearchParams<{ phone?: string }>();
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
          icon="alert-circle-outline"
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
    try {
      // On success the session changes and the root layout moves the user on.
      await verifyOtp(phone!, parsed.data);
    } catch (err) {
      setError(getAuthErrorMessage(err));
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError(null);
    setResending(true);
    try {
      await sendOtp(phone!);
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
      <AppText variant="headline">Enter the code</AppText>
      <AppText variant="bodyLg" className="mt-2 text-ink-500">
        We sent a 6-digit code to{' '}
        <AppText variant="bodyLg" className="font-semibold text-ink-900">
          {formatBDPhone(phone)}
        </AppText>
      </AppText>

      <TextField
        className="mt-8"
        label="Verification code"
        placeholder="------"
        value={code}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, 6);
          setCode(digits);
          if (error) setError(null);
          if (digits.length === 6 && !verifying) handleVerify(digits);
        }}
        error={error}
        keyboardType="number-pad"
        autoComplete="sms-otp"
        textContentType="oneTimeCode"
        autoFocus
        maxLength={6}
        editable={!verifying}
        inputClassName="text-center text-headline font-bold tracking-[12px]"
      />

      <View className="mt-6 flex-row items-center justify-center">
        {secondsLeft > 0 ? (
          <AppText className="text-ink-500">Resend code in {secondsLeft}s</AppText>
        ) : (
          <Button
            variant="ghost"
            label="Resend code"
            onPress={handleResend}
            loading={resending}
          />
        )}
      </View>

      <View className="mt-auto pt-8">
        <Button label="Verify" onPress={() => handleVerify(code)} loading={verifying} />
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

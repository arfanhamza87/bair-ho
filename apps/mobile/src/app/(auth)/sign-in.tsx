import { bdPhoneSchema } from '@bairho/shared';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, Screen, TextField } from '@/components/ui';
import { sendOtp } from '@/features/auth/api';
import { getAuthErrorMessage } from '@/features/auth/errors';

export default function SignInScreen() {
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function handleContinue() {
    const parsed = bdPhoneSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid mobile number');
      return;
    }
    setError(null);
    setSending(true);
    try {
      await sendOtp(parsed.data);
      router.push({ pathname: '/verify-otp', params: { phone: parsed.data } });
    } catch (err) {
      setError(getAuthErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen edges={['bottom']}>
      <AppText variant="headline">Enter your mobile number</AppText>
      <AppText variant="bodyLg" className="mt-2 text-ink-500">
        We will send you a 6-digit code by SMS to sign in or create your account.
      </AppText>

      <TextField
        className="mt-8"
        label="Mobile number"
        prefix="+880"
        placeholder="1712 345678"
        value={input}
        onChangeText={(text) => {
          setInput(text);
          if (error) setError(null);
        }}
        error={error}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        autoFocus
        maxLength={16}
        returnKeyType="done"
        onSubmitEditing={handleContinue}
      />

      <View className="mt-auto pt-8">
        <Button label="Send code" onPress={handleContinue} loading={sending} />
        <AppText variant="caption" className="mt-4 text-center">
          By continuing you agree to BairHo&apos;s Terms of Service and Privacy Policy.
        </AppText>
      </View>
    </Screen>
  );
}

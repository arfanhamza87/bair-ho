import { bdPhoneSchema } from '@bairho/shared';
import { isAuthError } from '@supabase/supabase-js';
import { router, useLocalSearchParams } from 'expo-router';
import { Phone } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Checkbox, CustomInput, PrimaryButton, Screen, SecondaryButton } from '@/components/ui';
import { sendOtp } from '@/features/auth/api';
import { AuthSwitchLink } from '@/features/auth/components/AuthSwitchLink';
import { getAuthErrorMessage } from '@/features/auth/errors';

/** Log in: existing accounts only (unknown numbers are offered "Create account"). */
export default function LoginScreen() {
  const params = useLocalSearchParams<{ phone?: string }>();
  const [input, setInput] = useState(params.phone ?? '');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [noAccount, setNoAccount] = useState(false);
  const [sending, setSending] = useState(false);

  async function handleSendCode() {
    const parsed = bdPhoneSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter a valid mobile number');
      return;
    }
    setError(null);
    setNoAccount(false);
    setSending(true);
    try {
      await sendOtp(parsed.data, { createUser: false });
      router.push({
        pathname: '/verify-otp',
        params: { phone: parsed.data, mode: 'login', remember: remember ? '1' : '0' },
      });
    } catch (err) {
      setNoAccount(isAuthError(err) && err.code === 'otp_disabled');
      setError(getAuthErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen edges={['bottom']}>
      <AppText variant="heading">Welcome back</AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        Log in with your mobile number. We will send you a 6-digit code by SMS.
      </AppText>

      <CustomInput
        className="mt-8"
        label="Mobile number"
        prefix="+880"
        placeholder="1712 345678"
        value={input}
        onChangeText={(text) => {
          setInput(text);
          if (error) setError(null);
          if (noAccount) setNoAccount(false);
        }}
        error={error}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        autoFocus
        maxLength={16}
        returnKeyType="done"
        onSubmitEditing={handleSendCode}
      />

      {noAccount ? (
        <SecondaryButton
          label="Create an account"
          className="mt-4"
          onPress={() => router.replace({ pathname: '/register', params: { phone: input } })}
        />
      ) : null}

      <Checkbox
        className="mt-5"
        checked={remember}
        onChange={setRemember}
        label="Keep me signed in on this device"
      />

      <View className="mt-auto pt-8">
        <PrimaryButton label="Send code" leftIcon={Phone} onPress={handleSendCode} loading={sending} />
        <AuthSwitchLink
          prompt="New to BairHo?"
          action="Create account"
          onPress={() => router.replace('/register')}
        />
      </View>
    </Screen>
  );
}

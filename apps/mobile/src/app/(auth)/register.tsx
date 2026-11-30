import { registrationSchema } from '@bairho/shared';
import { router, useLocalSearchParams } from 'expo-router';
import { Mail, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Checkbox, CustomInput, PrimaryButton, Screen } from '@/components/ui';
import { sendOtp } from '@/features/auth/api';
import { AuthSwitchLink } from '@/features/auth/components/AuthSwitchLink';
import { getAuthErrorMessage } from '@/features/auth/errors';

type Field = 'full_name' | 'phone' | 'email' | 'acceptedTerms';
type FieldErrors = Partial<Record<Field, string>>;

/** Create account: name + phone (required), email (optional). Verified by SMS code. */
export default function RegisterScreen() {
  const params = useLocalSearchParams<{ phone?: string }>();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState(params.phone ?? '');
  const [email, setEmail] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  function clearError(field: Field) {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
    if (formError) setFormError(null);
  }

  async function handleSubmit() {
    const parsed = registrationSchema.safeParse({
      full_name: fullName,
      phone,
      email,
      acceptedTerms,
    });
    if (!parsed.success) {
      const next: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field | undefined;
        if (field && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }

    setErrors({});
    setFormError(null);
    setSending(true);
    try {
      await sendOtp(parsed.data.phone, { createUser: true });
      router.push({
        pathname: '/verify-otp',
        params: {
          phone: parsed.data.phone,
          mode: 'register',
          name: parsed.data.full_name,
          email: parsed.data.email ?? '',
        },
      });
    } catch (err) {
      setFormError(getAuthErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen edges={['bottom']}>
      <AppText variant="heading">Create your account</AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        It takes less than a minute. We will verify your number with an SMS code.
      </AppText>

      <CustomInput
        className="mt-8"
        label="Full name"
        placeholder="As on your NID, e.g. Rahim Uddin"
        leftIcon={UserRound}
        value={fullName}
        onChangeText={(text) => {
          setFullName(text);
          clearError('full_name');
        }}
        error={errors.full_name}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        maxLength={80}
        returnKeyType="next"
      />

      <CustomInput
        className="mt-5"
        label="Mobile number"
        prefix="+880"
        placeholder="1712 345678"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          clearError('phone');
        }}
        error={errors.phone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        maxLength={16}
      />

      <CustomInput
        className="mt-5"
        label="Email (optional)"
        placeholder="name@example.com"
        leftIcon={Mail}
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          clearError('email');
        }}
        error={errors.email}
        hint="For booking receipts. You will still log in with your phone."
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={254}
      />

      <Checkbox
        className="mt-5"
        checked={acceptedTerms}
        onChange={(value) => {
          setAcceptedTerms(value);
          clearError('acceptedTerms');
        }}
        label="I agree to BairHo's Terms of Service and Privacy Policy"
        error={errors.acceptedTerms}
      />

      <View className="mt-auto pt-8">
        {formError ? (
          <AppText variant="bodySm" tone="danger" accessibilityLiveRegion="polite" className="mb-3 text-center">
            {formError}
          </AppText>
        ) : null}
        <PrimaryButton label="Create account" onPress={handleSubmit} loading={sending} />
        <AuthSwitchLink
          prompt="Already have an account?"
          action="Log in"
          onPress={() => router.replace('/sign-in')}
        />
      </View>
    </Screen>
  );
}

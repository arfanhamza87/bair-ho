import { fullNameSchema } from '@bairho/shared';
import { UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, Button, CustomInput, PrimaryButton, Screen } from '@/components/ui';
import { signOut } from '@/features/auth/api';
import { useUpdateMyProfile } from '@/features/profile/hooks';

export default function CompleteProfileScreen() {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const updateProfile = useUpdateMyProfile();

  function handleSave() {
    const parsed = fullNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Enter your name');
      return;
    }
    setError(null);
    // On success the profile cache updates and the root layout opens the app.
    updateProfile.mutate(
      { full_name: parsed.data },
      { onError: () => setError('Could not save your name. Check your connection and try again.') },
    );
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <AppText variant="overline" tone="accent">
        Welcome to BairHo
      </AppText>
      <AppText variant="heading" className="mt-2">
        What&apos;s your name?
      </AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        Use your name as it appears on your NID. Bike owners will see it on your bookings.
      </AppText>

      <CustomInput
        className="mt-8"
        label="Full name"
        placeholder="e.g. Rahim Uddin"
        leftIcon={UserRound}
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (error) setError(null);
        }}
        error={error}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        autoFocus
        maxLength={80}
        returnKeyType="done"
        onSubmitEditing={handleSave}
      />

      <View className="mt-auto pt-8">
        <PrimaryButton label="Continue" onPress={handleSave} loading={updateProfile.isPending} />
        <Button
          variant="ghost"
          label="Sign out"
          className="mt-2"
          onPress={() => signOut().catch(() => undefined)}
          disabled={updateProfile.isPending}
        />
      </View>
    </Screen>
  );
}

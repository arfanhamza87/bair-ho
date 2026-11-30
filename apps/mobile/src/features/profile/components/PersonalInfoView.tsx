import { formatBDPhone, updateProfileSchema } from '@bairho/shared';
import { Camera, Mail, Phone, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, Avatar, Button, CustomInput, PrimaryButton, Screen } from '@/components/ui';
import { colors } from '@/theme';

export interface PersonalInfoViewProps {
  fullName: string;
  email: string | null;
  phone: string;
  photoUri: string | null;
  saving: boolean;
  /** Error from the last save attempt (e.g. no connection). */
  saveError: string | null;
  /** Message after a successful save. */
  saved: boolean;
  onSave: (input: { full_name: string; email: string | null }) => void;
  onChangePhoto: () => void;
  onRemovePhoto: () => void;
  photoError?: string | null;
}

export function PersonalInfoView({
  fullName,
  email,
  phone,
  photoUri,
  saving,
  saveError,
  saved,
  onSave,
  onChangePhoto,
  onRemovePhoto,
  photoError,
}: PersonalInfoViewProps) {
  const [name, setName] = useState(fullName);
  const [mail, setMail] = useState(email ?? '');
  const [errors, setErrors] = useState<{ full_name?: string; email?: string }>({});

  const changed = name.trim() !== fullName.trim() || mail.trim().toLowerCase() !== (email ?? '');

  function save() {
    const parsed = updateProfileSchema.safeParse({ full_name: name, email: mail });
    if (!parsed.success) {
      const next: typeof errors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === 'full_name' || field === 'email') && !next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSave({ full_name: parsed.data.full_name ?? fullName, email: parsed.data.email ?? null });
  }

  return (
    <Screen edges={['top', 'bottom']}>
      <CustomHeader title="Personal information" showBack />

      <View className="items-center">
        <Pressable
          onPress={onChangePhoto}
          accessibilityRole="button"
          accessibilityLabel={photoUri ? 'Change profile photo' : 'Add profile photo'}>
          <Avatar name={fullName} uri={photoUri ?? undefined} size={96} />
          <View className="absolute bottom-0 right-0 h-9 w-9 items-center justify-center rounded-full border-2 border-surface bg-accent-strong">
            <Camera size={16} color={colors.content.DEFAULT} />
          </View>
        </Pressable>
        {photoUri ? <Button variant="ghost" size="sm" label="Remove photo" onPress={onRemovePhoto} className="mt-2" /> : null}
        <AppText variant="caption" tone="muted" className="mt-2 text-center">
          Your photo is kept on this phone only for now.
        </AppText>
        {photoError ? (
          <AppText variant="caption" tone="danger" className="mt-1 text-center">
            {photoError}
          </AppText>
        ) : null}
      </View>

      <CustomInput
        className="mt-6"
        label="Full name"
        leftIcon={UserRound}
        value={name}
        onChangeText={(text) => {
          setName(text);
          if (errors.full_name) setErrors((current) => ({ ...current, full_name: undefined }));
        }}
        error={errors.full_name}
        autoComplete="name"
        textContentType="name"
        autoCapitalize="words"
        maxLength={80}
      />
      <CustomInput
        className="mt-4"
        label="Email (optional)"
        leftIcon={Mail}
        value={mail}
        onChangeText={(text) => {
          setMail(text);
          if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
        }}
        error={errors.email}
        placeholder="name@example.com"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        maxLength={254}
      />
      <CustomInput
        className="mt-4"
        label="Mobile number"
        leftIcon={Phone}
        value={phone ? formatBDPhone(phone) : ''}
        editable={false}
        hint="Your number is your login and can't be changed here."
      />

      <View className="mt-auto pt-8">
        {saveError ? (
          <AppText variant="bodySm" tone="danger" className="mb-3 text-center" accessibilityLiveRegion="polite">
            {saveError}
          </AppText>
        ) : saved && !changed ? (
          <AppText variant="bodySm" tone="success" className="mb-3 text-center" accessibilityLiveRegion="polite">
            Saved to your account
          </AppText>
        ) : null}
        <PrimaryButton label="Save changes" onPress={save} loading={saving} disabled={!changed} />
      </View>
    </Screen>
  );
}

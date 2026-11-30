import { formatBDPhone, ownerProfileSchema, type OwnerProfile, type OwnerProfileInput } from '@bairho/shared';
import { House, Phone, Store, UserRound } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, CustomInput, FilterChip, PrimaryButton, Screen } from '@/components/ui';

import { ChipWrap, FieldLabel } from './FormParts';

export interface OwnerRegistrationViewProps {
  initial: OwnerProfileInput;
  phone: string;
  onSubmit: (owner: OwnerProfile) => void;
}

type Field = keyof OwnerProfileInput;

export function OwnerRegistrationView({ initial, phone, onSubmit }: OwnerRegistrationViewProps) {
  const [form, setForm] = useState<OwnerProfileInput>(initial);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});

  const set = (patch: Partial<OwnerProfileInput>) => {
    setForm((current) => ({ ...current, ...patch }));
    const keys = Object.keys(patch) as Field[];
    if (keys.some((key) => errors[key])) setErrors((current) => ({ ...current, ...Object.fromEntries(keys.map((key) => [key, undefined])) }));
  };

  function submit() {
    const parsed = ownerProfileSchema.safeParse(form);
    if (!parsed.success) {
      const next: Partial<Record<Field, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as Field;
        if (!next[field]) next[field] = issue.message;
      }
      setErrors(next);
      return;
    }
    onSubmit(parsed.data);
  }

  const isShop = form.ownerType === 'shop';

  return (
    <Screen edges={['top', 'bottom']}>
      <CustomHeader title="Owner details" subtitle="Tell renters and BairHo who you are" showBack />

      <View style={{ gap: 16 }}>
        <View>
          <FieldLabel>I am listing as</FieldLabel>
          <ChipWrap>
            <FilterChip label="Individual" icon={UserRound} selected={!isShop} onPress={() => set({ ownerType: 'individual' })} />
            <FilterChip label="Rental shop" icon={Store} selected={isShop} onPress={() => set({ ownerType: 'shop' })} />
          </ChipWrap>
        </View>

        <CustomInput
          label="Full name"
          leftIcon={UserRound}
          value={form.fullName}
          onChangeText={(fullName) => set({ fullName })}
          error={errors.fullName}
          autoCapitalize="words"
          maxLength={80}
          hint="As on your NID."
        />
        <CustomInput
          label="Mobile number"
          leftIcon={Phone}
          value={phone ? formatBDPhone(phone) : ''}
          editable={false}
          hint="From your account. Renters never see your number."
        />
        <CustomInput
          label="Address"
          leftIcon={House}
          placeholder="House, road, area, city"
          value={form.address}
          onChangeText={(address) => set({ address })}
          error={errors.address}
          maxLength={200}
        />

        {isShop ? (
          <>
            <CustomInput
              label="Shop name"
              leftIcon={Store}
              value={form.shopName}
              onChangeText={(shopName) => set({ shopName })}
              error={errors.shopName}
              maxLength={80}
            />
            <CustomInput
              label="Trade licence number"
              value={form.tradeLicence}
              onChangeText={(tradeLicence) => set({ tradeLicence })}
              error={errors.tradeLicence}
              autoCapitalize="characters"
              maxLength={30}
            />
          </>
        ) : null}

        <CustomInput
          label="About you (optional)"
          placeholder="e.g. Riding since 2015, I service my bikes every month."
          value={form.about}
          onChangeText={(about) => set({ about })}
          error={errors.about}
          multiline
          textAlignVertical="top"
          inputClassName="min-h-24"
          maxLength={300}
          hint="Shown to renters on your listings."
        />
      </View>

      <AppText variant="caption" tone="muted" className="mt-4">
        Saved on this phone for now. You&apos;ll also need to verify your NID and driving licence before submitting a listing.
      </AppText>

      <View className="mt-auto pt-8">
        <PrimaryButton label="Continue to listing" onPress={submit} />
      </View>
    </Screen>
  );
}

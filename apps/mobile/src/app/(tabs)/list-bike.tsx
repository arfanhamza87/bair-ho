import { BadgeCheck, Camera, CirclePlus, FileCheck, Wallet, type LucideIcon } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { AppText, ConfirmationModal, PrimaryButton, Screen } from '@/components/ui';
import { useAuth } from '@/features/auth/AuthProvider';
import { SignInPrompt } from '@/features/auth/components/SignInPrompt';
import { colors } from '@/theme';

const STEPS: { icon: LucideIcon; title: string; description: string }[] = [
  { icon: Camera, title: 'Add your bike', description: 'Model, photos, prices and where it is parked.' },
  { icon: FileCheck, title: 'Upload papers', description: 'Registration, tax token, fitness and insurance.' },
  { icon: BadgeCheck, title: 'Get verified', description: 'Our team checks your bike and documents.' },
  { icon: Wallet, title: 'Start earning', description: 'You keep 70% of every rental. BairHo handles delivery, document checks and helmets.' },
];

export default function ListBikeScreen() {
  const { session } = useAuth();
  const [infoOpen, setInfoOpen] = useState(false);

  if (!session) {
    return (
      <Screen>
        <AppText variant="heading">List your bike</AppText>
        <SignInPrompt
          icon={CirclePlus}
          title="Earn from your motorcycle"
          message="Sign in to list your bike and manage rental requests."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="heading">List your bike</AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        Turn your motorcycle into income in four steps.
      </AppText>

      <View className="mt-8">
        {STEPS.map(({ icon: Icon, title, description }, index) => (
          <View key={title} className="flex-row">
            <View className="items-center">
              <View className="h-11 w-11 items-center justify-center rounded-full bg-accent-soft">
                <Icon size={20} color={colors.accent.DEFAULT} />
              </View>
              {index < STEPS.length - 1 ? <View className="w-px flex-1 bg-line" /> : null}
            </View>
            <View className="ml-4 flex-1 pb-7">
              <AppText variant="overline" tone="muted">
                Step {index + 1}
              </AppText>
              <AppText variant="cardTitle" className="mt-1">
                {title}
              </AppText>
              <AppText variant="bodySm" tone="secondary" className="mt-0.5">
                {description}
              </AppText>
            </View>
          </View>
        ))}
      </View>

      <View className="mt-auto pt-4">
        <PrimaryButton label="Start listing" leftIcon={CirclePlus} onPress={() => setInfoOpen(true)} />
      </View>

      <ConfirmationModal
        visible={infoOpen}
        icon={CirclePlus}
        title="Listing opens soon"
        message="Bike listing with document upload and verification is coming in an upcoming update."
        confirmLabel="Got it"
        hideCancel
        onConfirm={() => setInfoOpen(false)}
        onCancel={() => setInfoOpen(false)}
      />
    </Screen>
  );
}

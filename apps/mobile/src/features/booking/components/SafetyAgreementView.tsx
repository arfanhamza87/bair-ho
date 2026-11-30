import { ScrollText } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, Checkbox, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';

import { SAFETY_RULES } from '../safety-rules';

export interface SafetyAgreementViewProps {
  onAccept: () => void;
  onBack: () => void;
}

/** Safety rules the rider must accept before the booking is confirmed. */
export function SafetyAgreementView({ onAccept, onBack }: SafetyAgreementViewProps) {
  const insets = useSafeAreaInsets();
  const [accepted, setAccepted] = useState(false);

  return (
    <View className="flex-1 bg-surface">
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 170 + insets.bottom, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}>
        <CustomHeader title="Safety agreement" subtitle="Last step before your booking" showBack onBack={onBack} />

        <View className="flex-row items-center rounded-lg border border-line bg-surface-card p-4">
          <View className="h-11 w-11 items-center justify-center rounded-full bg-accent-soft">
            <ScrollText size={20} color={colors.accent.DEFAULT} />
          </View>
          <AppText variant="bodySm" tone="secondary" className="ml-3 flex-1">
            Please read BairHo’s safety rules. They keep you, your passenger and others on the road safe.
          </AppText>
        </View>

        <View className="mt-4 rounded-lg border border-line bg-surface-card px-4">
          {SAFETY_RULES.map(({ icon: Icon, title, detail }, index) => (
            <View
              key={title}
              accessible
              accessibilityLabel={`${index + 1}. ${title}. ${detail}`}
              className={`flex-row items-start py-3 ${index > 0 ? 'border-t border-line' : ''}`}>
              <View className="h-9 w-9 items-center justify-center rounded-full bg-surface-elevated">
                <Icon size={18} color={colors.accent.DEFAULT} />
              </View>
              <View className="ml-3 flex-1">
                <AppText variant="bodySm" weight="bold">
                  {title}
                </AppText>
                <AppText variant="caption" className="mt-0.5">
                  {detail}
                </AppText>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-2"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        <Checkbox
          checked={accepted}
          onChange={setAccepted}
          label="I have read and agree to follow BairHo’s safety rules."
        />
        <PrimaryButton
          label="Accept and confirm booking"
          disabled={!accepted}
          onPress={onAccept}
          className="mt-2"
        />
      </View>
    </View>
  );
}

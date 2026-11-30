import { LISTING_STEPS, type ListingStep } from '@bairho/shared';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CustomHeader } from '@/components/navigation/CustomHeader';
import { AppText, PrimaryButton } from '@/components/ui';

import { STEP_HINT, STEP_TITLE } from '../content';

export interface StepScaffoldProps {
  step: ListingStep;
  children: ReactNode;
  primaryLabel: string;
  onPrimary: () => void;
  onBack: () => void;
  loading?: boolean;
  /** Shown above the button, e.g. "Fix the highlighted fields". */
  footerError?: string | null;
}

/** Frame for each listing step: header, "Step n of 10" progress bar, content and a fixed action button. */
export function StepScaffold({ step, children, primaryLabel, onPrimary, onBack, loading, footerError }: StepScaffoldProps) {
  const insets = useSafeAreaInsets();
  const index = LISTING_STEPS.indexOf(step);
  const progress = (index + 1) / LISTING_STEPS.length;

  return (
    <KeyboardAvoidingView className="flex-1 bg-surface" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 8, paddingBottom: 140 + insets.bottom, paddingHorizontal: 20 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <CustomHeader title={STEP_TITLE[step]} subtitle={STEP_HINT[step]} showBack onBack={onBack} />
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={`Step ${index + 1} of ${LISTING_STEPS.length}`}
          accessibilityValue={{ min: 0, max: LISTING_STEPS.length, now: index + 1 }}
          className="mb-6">
          <View className="flex-row items-center justify-between">
            <AppText variant="overline" tone="muted">
              Step {index + 1} of {LISTING_STEPS.length}
            </AppText>
          </View>
          <View className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-elevated">
            <View className="h-full rounded-full bg-accent" style={{ width: `${progress * 100}%` }} />
          </View>
        </View>
        {children}
      </ScrollView>

      <View
        className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface-secondary px-5 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
        {footerError ? (
          <AppText variant="caption" tone="danger" className="mb-2 text-center" accessibilityLiveRegion="polite">
            {footerError}
          </AppText>
        ) : null}
        <PrimaryButton label={primaryLabel} onPress={onPrimary} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

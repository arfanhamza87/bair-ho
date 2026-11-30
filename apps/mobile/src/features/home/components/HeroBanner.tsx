import { ArrowRight, Motorbike } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';

interface HeroBannerProps {
  onExplore: () => void;
}

/** Short hero with a single call to action. */
export function HeroBanner({ onExplore }: HeroBannerProps) {
  return (
    <View className="overflow-hidden rounded-xl border border-line bg-surface-secondary p-5">
      {/* Decorative artwork */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        className="absolute -right-8 -top-4">
        <View className="h-44 w-44 items-center justify-center rounded-full border border-accent/40 bg-accent-soft">
          <Motorbike size={80} color={colors.accent.DEFAULT} strokeWidth={1.2} />
        </View>
      </View>

      <AppText variant="display" className="max-w-[65%]">
        Find Your Next Ride.
      </AppText>
      <AppText variant="bodyLg" tone="secondary" className="mt-2">
        Explore. Choose. Ride.
      </AppText>
      <PrimaryButton label="Explore bikes" rightIcon={ArrowRight} onPress={onExplore} className="mt-5" />
    </View>
  );
}

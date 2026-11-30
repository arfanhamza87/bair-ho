import { Motorbike, Search } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';

interface HeroBannerProps {
  onSearch: () => void;
}

/**
 * Hero with headline and search call to action. Until real bike photography is
 * available, the visual is a large outlined motorbike mark.
 */
export function HeroBanner({ onSearch }: HeroBannerProps) {
  return (
    <View className="overflow-hidden rounded-xl border border-line bg-surface-secondary p-5">
      {/* Decorative artwork */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        className="absolute -right-10 -top-6">
        <View className="h-56 w-56 items-center justify-center rounded-full border border-line">
          <View className="h-40 w-40 items-center justify-center rounded-full border border-accent/40 bg-accent-soft">
            <Motorbike size={92} color={colors.accent.DEFAULT} strokeWidth={1.2} />
          </View>
        </View>
      </View>

      <View className="h-1 w-10 rounded-full bg-accent" />
      <AppText variant="overline" tone="accent" className="mt-4">
        Motorcycle rentals · Bangladesh
      </AppText>
      <AppText variant="display" className="mt-2 max-w-[70%]">
        Find Your Next Ride.
      </AppText>
      <AppText variant="section" tone="secondary" weight="semibold" className="mt-2">
        Explore. Choose. Ride.
      </AppText>

      <PrimaryButton label="Search bikes" leftIcon={Search} onPress={onSearch} className="mt-6" />
    </View>
  );
}

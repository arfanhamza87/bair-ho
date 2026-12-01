import { View } from 'react-native';

import { BRAND } from '@/constants/brand';

import { AppText } from './AppText';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

const sizeVariant = { sm: 'section', md: 'heading', lg: 'display', xl: 'hero' } as const;

/** BAIRHO wordmark: "BAIR" in white, "HO" in brand red. */
export function BrandLogo({ size = 'md', showTagline = false, className }: BrandLogoProps) {
  const variant = sizeVariant[size];
  return (
    <View className={className} accessible accessibilityRole="header" accessibilityLabel={BRAND.name}>
      {/* The wrapper is the heading; the inner text must not be another one (nested <h1> on web). */}
      <AppText variant={variant} weight="extrabold" className="tracking-tight" accessibilityRole="none">
        BAIR
        <AppText variant={variant} weight="extrabold" tone="accent" accessibilityRole="none">
          HO
        </AppText>
      </AppText>
      {showTagline ? (
        <AppText variant="bodySm" tone="secondary" className="mt-1">
          {BRAND.tagline}
        </AppText>
      ) : null}
    </View>
  );
}

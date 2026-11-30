import { Image } from 'expo-image';
import { View } from 'react-native';

import { cn } from '@/utils/cn';

import { AppText } from './AppText';

export interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  className?: string;
}

/** Initials of the first two words, e.g. "Rafiq Ahmed" → "RA". */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('') || '?';
}

/** Round profile picture, falling back to initials. Decorative: pair it with a visible name. */
export function Avatar({ name, uri, size = 48, className }: AvatarProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className={cn('items-center justify-center overflow-hidden rounded-full bg-accent-strong', className)}
      style={{ width: size, height: size }}>
      {uri ? (
        <Image source={{ uri }} contentFit="cover" style={{ width: size, height: size }} />
      ) : (
        <AppText variant={size >= 56 ? 'section' : size >= 40 ? 'bodySm' : 'caption'} weight="bold" tone="primary">
          {initials(name)}
        </AppText>
      )}
    </View>
  );
}

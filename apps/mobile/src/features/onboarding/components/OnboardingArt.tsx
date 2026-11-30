import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { colors } from '@/theme';

import type { OnboardingHighlight } from '../slides';

export interface OnboardingArtProps {
  icon: LucideIcon;
  highlights: readonly OnboardingHighlight[];
  /** Diameter of the illustration in px. */
  size: number;
}

/**
 * Illustration: concentric rings around a brand-red disc with the slide icon,
 * plus three benefit chips. Decorative (the slide text carries the meaning),
 * so it is hidden from screen readers.
 */
export function OnboardingArt({ icon: Icon, highlights, size }: OnboardingArtProps) {
  const middle = size * 0.72;
  const inner = size * 0.46;
  const chipPositions = [
    { top: size * 0.06, left: -size * 0.04 },
    { top: size * 0.42, right: -size * 0.1 },
    { bottom: size * 0.04, left: size * 0.02 },
  ] as const;

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size }}
      className="items-center justify-center">
      <View
        className="absolute rounded-full border border-line"
        style={{ width: size, height: size }}
      />
      <View
        className="absolute rounded-full border border-line-strong bg-surface-secondary"
        style={{ width: middle, height: middle }}
      />
      <View
        className="items-center justify-center rounded-full border border-accent bg-accent-soft"
        style={{ width: inner, height: inner }}>
        <Icon size={inner * 0.42} color={colors.accent.DEFAULT} strokeWidth={1.6} />
      </View>

      {highlights.map((highlight, index) => {
        const ChipIcon = highlight.icon;
        return (
          <View
            key={highlight.label}
            className="absolute flex-row items-center rounded-full border border-line bg-surface-card px-3 py-2"
            style={chipPositions[index]}>
            <ChipIcon size={14} color={colors.accent.text} strokeWidth={2.2} />
            <AppText variant="caption" weight="semibold" tone="primary" className="ml-1.5">
              {highlight.label}
            </AppText>
          </View>
        );
      })}
    </View>
  );
}

import { useEffect } from 'react';
import type { DimensionValue } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { colors, radii } from '@/theme';

export interface LoadingSkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  radius?: number;
  /** Size by width/height ratio instead of a fixed height (e.g. photo placeholders). */
  aspectRatio?: number;
  /** Extra styles, e.g. margins: { marginTop: 8 }. */
  style?: object;
}

/**
 * Pulsing placeholder block shown while content loads. Respects the system
 * "reduce motion" setting (shows a static block instead).
 */
export function LoadingSkeleton({
  width = '100%',
  height = 16,
  radius = radii.sm,
  aspectRatio,
  style,
}: LoadingSkeletonProps) {
  const reduceMotion = useReducedMotion();
  const opacity = useSharedValue(0.55);

  useEffect(() => {
    if (reduceMotion) return;
    opacity.set(withRepeat(withTiming(1, { duration: 850 }), -1, true));
    return () => cancelAnimation(opacity);
  }, [opacity, reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.get() }));

  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        {
          width,
          ...(aspectRatio ? { aspectRatio } : { height }),
          borderRadius: radius,
          backgroundColor: colors.surface.elevated,
        },
        style,
        animatedStyle,
      ]}
    />
  );
}

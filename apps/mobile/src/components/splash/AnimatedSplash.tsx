import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/ui/AppText';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { BRAND } from '@/constants/brand';
import { colors } from '@/theme';

const TRACK_WIDTH = 160;
const BAR_WIDTH = 56;

export interface AnimatedSplashProps {
  /** When true, the splash fades out and then calls onFinished. */
  done: boolean;
  onFinished: () => void;
}

/**
 * Branded in-app splash shown over the app while it starts (fonts, session, profile).
 * The native splash is a plain dark screen, so the hand-off is seamless.
 */
export function AnimatedSplash({ done, onFinished }: AnimatedSplashProps) {
  const reduceMotion = useReducedMotion();
  const logoOpacity = useSharedValue(0);
  const logoScale = useSharedValue(reduceMotion ? 1 : 0.92);
  const taglineOpacity = useSharedValue(0);
  const barX = useSharedValue(-BAR_WIDTH);
  const containerOpacity = useSharedValue(1);

  useEffect(() => {
    const ease = Easing.out(Easing.cubic);
    logoOpacity.set(withTiming(1, { duration: 500, easing: ease }));
    if (!reduceMotion) logoScale.set(withTiming(1, { duration: 700, easing: ease }));
    taglineOpacity.set(withDelay(300, withTiming(1, { duration: 500, easing: ease })));
    if (!reduceMotion) {
      barX.set(
        withRepeat(
          withTiming(TRACK_WIDTH, { duration: 1100, easing: Easing.inOut(Easing.quad) }),
          -1,
          false,
        ),
      );
    }
    return () => cancelAnimation(barX);
  }, [barX, logoOpacity, logoScale, reduceMotion, taglineOpacity]);

  useEffect(() => {
    if (!done) return;
    containerOpacity.set(
      withTiming(0, { duration: 350 }, (finished) => {
        if (finished) scheduleOnRN(onFinished);
      }),
    );
  }, [containerOpacity, done, onFinished]);

  const containerStyle = useAnimatedStyle(() => ({ opacity: containerOpacity.get() }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.get(),
    transform: [{ scale: logoScale.get() }],
  }));
  const taglineStyle = useAnimatedStyle(() => ({ opacity: taglineOpacity.get() }));
  const barStyle = useAnimatedStyle(() => ({ transform: [{ translateX: barX.get() }] }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={`${BRAND.name} is loading`}
      accessibilityLiveRegion="polite"
      pointerEvents={done ? 'none' : 'auto'}
      style={[
        {
          position: 'absolute',
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
          backgroundColor: colors.surface.DEFAULT,
          alignItems: 'center',
          justifyContent: 'center',
        },
        containerStyle,
      ]}>
      <Animated.View style={logoStyle}>
        <BrandLogo size="xl" />
      </Animated.View>

      <Animated.View style={taglineStyle}>
        <AppText variant="body" tone="secondary" className="mt-3 text-center">
          {BRAND.tagline}
        </AppText>
      </Animated.View>

      <View className="absolute bottom-24 items-center">
        {reduceMotion ? (
          <ActivityIndicator color={colors.accent.DEFAULT} />
        ) : (
          <View
            className="h-[3px] overflow-hidden rounded-full bg-line"
            style={{ width: TRACK_WIDTH }}>
            <Animated.View
              style={[
                { width: BAR_WIDTH, height: 3, borderRadius: 2, backgroundColor: colors.accent.DEFAULT },
                barStyle,
              ]}
            />
          </View>
        )}
      </View>
    </Animated.View>
  );
}

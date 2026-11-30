import { View } from 'react-native';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

import { colors } from '@/theme';

interface ProgressDotsProps {
  count: number;
  /** Index of the current step, for screen readers. */
  activeIndex: number;
  /** Horizontal scroll offset, so the dots animate smoothly while swiping. */
  scrollX: SharedValue<number>;
  pageWidth: number;
}

function Dot({ index, scrollX, pageWidth }: { index: number; scrollX: SharedValue<number>; pageWidth: number }) {
  const style = useAnimatedStyle(() => {
    const position = scrollX.get() / pageWidth;
    const range = [index - 1, index, index + 1];
    return {
      width: interpolate(position, range, [8, 28, 8], 'clamp'),
      backgroundColor: interpolateColor(position, range, [
        colors.line.strong,
        colors.accent.DEFAULT,
        colors.line.strong,
      ]),
    };
  });
  return <Animated.View style={[{ height: 8, borderRadius: 4, marginHorizontal: 4 }, style]} />;
}

export function ProgressDots({ count, activeIndex, scrollX, pageWidth }: ProgressDotsProps) {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Step ${activeIndex + 1} of ${count}`}
      accessibilityValue={{ min: 1, max: count, now: activeIndex + 1 }}
      className="flex-row items-center justify-center">
      {Array.from({ length: count }, (_, index) => (
        <Dot key={index} index={index} scrollX={scrollX} pageWidth={pageWidth} />
      ))}
    </View>
  );
}

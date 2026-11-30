import { ArrowRight, ChevronLeft } from 'lucide-react-native';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, BrandLogo, Button, PrimaryButton } from '@/components/ui';
import { cn } from '@/utils/cn';

import { ONBOARDING_SLIDES, type OnboardingSlide } from '../slides';
import { OnboardingArt } from './OnboardingArt';
import { ProgressDots } from './ProgressDots';

export interface OnboardingCarouselProps {
  /** Called by Skip and Get Started. */
  onFinish: () => void;
  slides?: readonly OnboardingSlide[];
}

function SlidePage({
  slide,
  index,
  width,
  artSize,
  scrollX,
}: {
  slide: OnboardingSlide;
  index: number;
  width: number;
  artSize: number;
  scrollX: SharedValue<number>;
}) {
  // Gentle parallax: the illustration fades and scales as it scrolls away.
  const artStyle = useAnimatedStyle(() => {
    const position = scrollX.get() / width;
    const range = [index - 1, index, index + 1];
    return {
      opacity: interpolate(position, range, [0, 1, 0], 'clamp'),
      transform: [{ scale: interpolate(position, range, [0.85, 1, 0.85], 'clamp') }],
    };
  });

  return (
    <View style={{ width }} className="flex-1 px-5">
      <View className="flex-1 items-center justify-center">
        <Animated.View style={artStyle}>
          <OnboardingArt icon={slide.icon} highlights={slide.highlights} size={artSize} />
        </Animated.View>
      </View>
      <View className="pb-6">
        <AppText variant="overline" tone="accent">
          {slide.overline}
        </AppText>
        <AppText variant="heading" className="mt-2">
          {slide.title}
        </AppText>
        <AppText variant="bodyLg" tone="secondary" className="mt-3">
          {slide.body}
        </AppText>
      </View>
    </View>
  );
}

export function OnboardingCarousel({ onFinish, slides = ONBOARDING_SLIDES }: OnboardingCarouselProps) {
  const { width, height } = useWindowDimensions();
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollX = useSharedValue(0);
  const [index, setIndex] = useState(0);

  const isFirst = index === 0;
  const isLast = index === slides.length - 1;
  const artSize = Math.min(width * 0.68, height * 0.34, 320);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollX.set(event.contentOffset.x);
  });

  function goTo(nextIndex: number) {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    setIndex(clamped);
    scrollRef.current?.scrollTo({ x: clamped * width, animated: true });
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface">
      <View className="h-14 flex-row items-center justify-between px-5">
        <BrandLogo size="sm" />
        <View className={cn(isLast && 'opacity-0')} pointerEvents={isLast ? 'none' : 'auto'}>
          <Button
            variant="ghost"
            size="sm"
            label="Skip"
            onPress={onFinish}
            accessibilityElementsHidden={isLast}
            importantForAccessibility={isLast ? 'no-hide-descendants' : 'auto'}
          />
        </View>
      </View>

      <Animated.ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onMomentumScrollEnd={(event) => setIndex(Math.round(event.nativeEvent.contentOffset.x / width))}
        style={{ flex: 1 }}>
        {slides.map((slide, slideIndex) => (
          <SlidePage
            key={slide.id}
            slide={slide}
            index={slideIndex}
            width={width}
            artSize={artSize}
            scrollX={scrollX}
          />
        ))}
      </Animated.ScrollView>

      <View className="px-5 pb-4 pt-2">
        <ProgressDots count={slides.length} activeIndex={index} scrollX={scrollX} pageWidth={width} />
        <View className="mt-6 flex-row">
          {isFirst ? null : (
            <Button
              variant="secondary"
              label="Previous"
              leftIcon={ChevronLeft}
              onPress={() => goTo(index - 1)}
              className="mr-3"
            />
          )}
          <PrimaryButton
            label={isLast ? 'Get Started' : 'Next'}
            rightIcon={ArrowRight}
            onPress={isLast ? onFinish : () => goTo(index + 1)}
            className="flex-1"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

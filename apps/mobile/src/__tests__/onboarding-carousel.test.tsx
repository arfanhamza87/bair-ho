import { fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OnboardingCarousel } from '@/features/onboarding/components/OnboardingCarousel';
import { ONBOARDING_SLIDES } from '@/features/onboarding/slides';

const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

async function renderCarousel() {
  const onFinish = jest.fn();
  await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <OnboardingCarousel onFinish={onFinish} />
    </SafeAreaProvider>,
  );
  return { onFinish };
}

const step = (n: number) => screen.getByLabelText(`Step ${n} of ${ONBOARDING_SLIDES.length}`);
const button = (name: string) => screen.getByRole('button', { name });
const queryButton = (name: string) => screen.queryByRole('button', { name });

describe('OnboardingCarousel', () => {
  it('shows all three slides with their titles', async () => {
    await renderCarousel();
    expect(screen.getByText('Find Your Perfect Ride')).toBeTruthy();
    expect(screen.getByText('Your Bike, Your Earnings')).toBeTruthy();
    expect(screen.getByText('Safe Rides, Better Experiences')).toBeTruthy();
  });

  it('starts on step 1 with Next and Skip, and no Previous', async () => {
    await renderCarousel();
    expect(step(1)).toBeTruthy();
    expect(button('Next')).toBeTruthy();
    expect(button('Skip')).toBeTruthy();
    expect(queryButton('Previous')).toBeNull();
  });

  it('moves forward with Next and back with Previous', async () => {
    await renderCarousel();
    await fireEvent.press(button('Next'));
    expect(step(2)).toBeTruthy();
    expect(button('Previous')).toBeTruthy();

    await fireEvent.press(button('Previous'));
    expect(step(1)).toBeTruthy();
    expect(queryButton('Previous')).toBeNull();
  });

  it('shows Get Started on the last step and finishes', async () => {
    const { onFinish } = await renderCarousel();
    await fireEvent.press(button('Next'));
    await fireEvent.press(button('Next'));

    expect(step(3)).toBeTruthy();
    expect(queryButton('Next')).toBeNull();
    await fireEvent.press(button('Get Started'));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('Skip finishes onboarding from the first step', async () => {
    const { onFinish } = await renderCarousel();
    await fireEvent.press(button('Skip'));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('hides Skip on the last step', async () => {
    await renderCarousel();
    await fireEvent.press(button('Next'));
    await fireEvent.press(button('Next'));
    expect(queryButton('Skip')).toBeNull();
  });

  it('does not go past the last step', async () => {
    await renderCarousel();
    await fireEvent.press(button('Next'));
    await fireEvent.press(button('Next'));
    await fireEvent.press(button('Get Started'));
    expect(step(3)).toBeTruthy();
  });
});

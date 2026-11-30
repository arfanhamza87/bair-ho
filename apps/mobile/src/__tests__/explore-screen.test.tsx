import { fireEvent, render, screen } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BikeCard } from '@/components/bike/BikeCard';
import { fetchBike } from '@/features/bikes/api';
import { ExploreScreen } from '@/features/bikes/components/ExploreScreen';
import type { ExploreParams } from '@/features/bikes/navigation';
import { LocationProvider } from '@/features/location/LocationProvider';

const safeAreaMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

async function renderExplore(initial: ExploreParams = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <SafeAreaProvider initialMetrics={safeAreaMetrics}>
      <QueryClientProvider client={queryClient}>
        <LocationProvider>
          <ExploreScreen initial={initial} />
        </LocationProvider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  // Wait for the sample data to load.
  await screen.findByText(/\d+ bikes?$/);
}

const count = () => screen.getByText(/^\d+ bikes?$/).props.children as string;

describe('Explore screen', () => {
  it('lists all sample bikes by default', async () => {
    await renderExplore();
    expect(count()).toBe('17 bikes');
  });

  it('searches by model name', async () => {
    await renderExplore();
    await fireEvent.changeText(screen.getByLabelText('e.g. R15, Suzuki, Adventure, Mirpur'), 'r15');
    // R15 V3, R15 V4, and GSX-R150 (whose name contains "R150").
    expect(count()).toBe('3 bikes');
    expect(screen.getByText('Yamaha R15 V4')).toBeTruthy();
    expect(screen.getByText('Yamaha R15 V3')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('e.g. R15, Suzuki, Adventure, Mirpur'), 'r15 v4');
    expect(count()).toBe('1 bike');
  });

  it('filters by category and then by model', async () => {
    await renderExplore();
    await fireEvent.press(screen.getByRole('button', { name: 'Adventure / Touring' }));
    expect(count()).toBe('3 bikes');

    await fireEvent.press(screen.getByRole('button', { name: 'NX200' }));
    expect(count()).toBe('1 bike');
    expect(screen.getByText('Honda NX200')).toBeTruthy();
  });

  it('starts filtered when opened from a Home category card', async () => {
    await renderExplore({ category: 'sport' });
    expect(count()).toBe('5 bikes');
  });

  it('shows an empty state and can clear filters', async () => {
    await renderExplore();
    await fireEvent.changeText(screen.getByLabelText('e.g. R15, Suzuki, Adventure, Mirpur'), 'ducati');
    expect(screen.getByText('No bikes match')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'Clear filters' }));
    expect(count()).toBe('17 bikes');
  });
});

describe('BikeCard', () => {
  it('shows hourly, daily and monthly prices and responds to taps', async () => {
    const bike = (await fetchBike('bk-001'))!;
    const onPress = jest.fn();
    await render(<BikeCard bike={bike} categoryLabel="Sports" onPress={onPress} />);

    expect(screen.getByText('৳350')).toBeTruthy();
    expect(screen.getByText('৳2,200')).toBeTruthy();
    expect(screen.getByText('৳45,000')).toBeTruthy();
    expect(screen.getByText('Yamaha R15 V4')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /Yamaha R15 V4/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

import { fireEvent, render, screen, within } from '@testing-library/react-native';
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
const SEARCH_LABEL = 'Search R15, Gixxer, NX200, V-Strom…';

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
  await screen.findByText(/^\d+ bikes?$/);
}

const count = () => screen.getByText(/^\d+ bikes?$/).props.children as string;
const button = (name: string | RegExp) => screen.getByRole('button', { name });
const search = (text: string) => fireEvent.changeText(screen.getByLabelText(SEARCH_LABEL), text);

describe('Explore screen', () => {
  it('shows one simple list of all motorcycles by default', async () => {
    await renderExplore();
    expect(count()).toBe('17 bikes');
    expect(screen.queryByText('Recommended for you')).toBeNull();
    // The list holds all 17 bikes but only draws the first batch until you scroll (virtualised).
    expect(screen.getByTestId('explore-results').props.data).toHaveLength(17);
    const drawn = screen.getAllByRole('button', { name: /rated/ }).length;
    expect(drawn).toBeGreaterThanOrEqual(8);
    expect(drawn).toBeLessThanOrEqual(17);
  });

  it('searches by model', async () => {
    await renderExplore();
    await search('nx200');
    expect(count()).toBe('1 bike');
    expect(screen.getByText('Honda NX200')).toBeTruthy();
  });

  it('category tabs filter results', async () => {
    await renderExplore();
    await fireEvent.press(button('Adventure / Touring'));
    expect(count()).toBe('3 bikes');
    await fireEvent.press(button('All'));
    expect(count()).toBe('17 bikes');
  });

  it('applies filters from the sheet and shows removable chips', async () => {
    await renderExplore();
    await fireEvent.press(button('Filters'));

    // In the sheet: Honda only, available now.
    await fireEvent.press(button('Honda'));
    await fireEvent.press(button('Available now'));
    const apply = button(/^Show \d+ bikes?$/);
    expect(apply).toBeTruthy();
    await fireEvent.press(apply);

    // Honda bikes: X-Blade, Hornet 2.0, NX200 (all available).
    expect(count()).toBe('3 bikes');
    expect(button('Filters, 2 active')).toBeTruthy();

    // Removing the Honda chip widens the results again.
    await fireEvent.press(button('Honda'));
    expect(button('Filters, 1 active')).toBeTruthy();
    expect(Number(count().split(' ')[0])).toBeGreaterThan(3);

    await fireEvent.press(button('Clear filters'));
    expect(count()).toBe('17 bikes');
  });

  it('switching to monthly prices changes the cards and price filter', async () => {
    await renderExplore();
    await fireEvent.press(button('Filters'));
    await fireEvent.press(button('Monthly'));
    await fireEvent.changeText(screen.getByLabelText('Minimum'), '40000');
    await fireEvent.press(button(/^Show \d+ bikes?$/));

    // Bikes at ৳40,000+/month: R15 V4 (45,000), GSX-R150 (40,000), V-Strom SX (60,000).
    expect(count()).toBe('3 bikes');
    // Active chip describes the range, and cards now show monthly prices.
    expect(button('From ৳40,000/month')).toBeTruthy();
    expect(screen.getByText('৳60,000')).toBeTruthy();
    expect(screen.getAllByText('/month')).toHaveLength(3);
  });

  it('blocks an impossible price range', async () => {
    await renderExplore();
    await fireEvent.press(button('Filters'));
    await fireEvent.changeText(screen.getByLabelText('Minimum'), '5000');
    await fireEvent.changeText(screen.getByLabelText('Maximum'), '1000');
    expect(screen.getByText('Minimum price is higher than the maximum.')).toBeTruthy();
    expect(button(/^Show \d+ bikes?$/).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
  });

  it('sorts by highest rated', async () => {
    await renderExplore();
    await search('suzuki'); // results only (no discovery rows), Suzuki bikes
    await fireEvent.press(button(/^Sort: /));
    await fireEvent.press(screen.getByRole('radio', { name: 'Highest Rated' }));
    expect(button('Sort: Highest Rated. Change sorting')).toBeTruthy();

    const cards = screen.getAllByRole('button', { name: /^Suzuki .* rated/ });
    const ratings = cards.map((card) => Number(/rated (\d\.\d)/.exec(card.props.accessibilityLabel)![1]));
    expect(ratings).toEqual([...ratings].sort((a, b) => b - a));
    // V-Strom SX (5.0) is the top-rated Suzuki.
    expect(within(cards[0]!).getByText('Suzuki V-Strom SX')).toBeTruthy();
  });

  it('shows the empty state for unknown models', async () => {
    await renderExplore();
    await search('ducati');
    expect(screen.getByText('No bikes match')).toBeTruthy();
    await fireEvent.press(screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!);
    expect(count()).toBe('17 bikes');
  });

  it('starts filtered when opened from a Home category card', async () => {
    await renderExplore({ category: 'sport' });
    expect(count()).toBe('5 bikes');
  });
});

describe('BikeCard', () => {
  it('shows the daily price, with hourly and monthly in one quiet line, and responds to taps', async () => {
    const bike = (await fetchBike('bk-001'))!;
    const onPress = jest.fn();
    await render(<BikeCard bike={bike} categoryLabel="Sports" onPress={onPress} />);

    expect(screen.getByText('৳2,200')).toBeTruthy();
    expect(screen.getByText('৳350/hr · ৳45,000/mo')).toBeTruthy();
    expect(screen.getByText('Sports · 155cc · Banani')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: /Yamaha R15 V4/ }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('list cards show the chosen rental period', async () => {
    const bike = (await fetchBike('bk-001'))!;
    await render(<BikeCard bike={bike} variant="list" priceUnit="hour" categoryLabel="Sports" />);
    expect(screen.getByText('৳350')).toBeTruthy();
    expect(screen.getByText('/hour')).toBeTruthy();
  });
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Share } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BikeInfoCard } from '@/components/bike/BikeInfoCard';
import { ImageGallery } from '@/components/bike/ImageGallery';
import { fetchBike, fetchBikeReviews, fetchRentalSettings } from '@/features/bikes/api';
import { BikeDetailView, shareMessage } from '@/features/bikes/components/BikeDetailView';
import { useWishlist, WishlistProvider, WISHLIST_STORAGE_KEY } from '@/features/wishlist/WishlistProvider';
import { MOCK_LISTINGS } from '@/mock-data/bikes';
import { MOCK_MODELS } from '@/mock-data/catalog';
import { MOCK_OWNERS } from '@/mock-data/owners';
import { MOCK_REVIEWS } from '@/mock-data/reviews';
import type { Bike } from '@/types/bike';

jest.mock('@/features/booking/navigation', () => ({ BOOKING_AVAILABLE: true, startBooking: jest.fn(() => true) }));
// eslint-disable-next-line import/first
import { startBooking } from '@/features/booking/navigation';

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const Providers = ({ children }: { children: ReactNode }) => (
  <SafeAreaProvider initialMetrics={metrics}>{children}</SafeAreaProvider>
);

async function renderDetail(bike: Bike, overrides: Partial<Parameters<typeof BikeDetailView>[0]> = {}) {
  const props = {
    bike,
    categoryLabel: 'Adventure / Touring',
    reviews: await fetchBikeReviews(bike.id),
    settings: await fetchRentalSettings(),
    isWishlisted: false,
    onToggleWishlist: jest.fn(),
    onBack: jest.fn(),
    helmetFromPrice: 40,
    ...overrides,
  };
  await render(
    <Providers>
      <BikeDetailView {...props} />
    </Providers>,
  );
  return props;
}

describe('sample detail data', () => {
  it('every listing has a real owner, a description and features', () => {
    for (const listing of MOCK_LISTINGS) {
      expect(MOCK_OWNERS.some((owner) => owner.id === listing.ownerId)).toBe(true);
      expect(listing.description.length).toBeGreaterThan(20);
      expect(listing.features.length).toBeGreaterThan(0);
    }
  });

  it('reviews belong to existing bikes and have valid ratings', () => {
    for (const review of MOCK_REVIEWS) {
      expect(MOCK_LISTINGS.some((listing) => listing.id === review.bikeId)).toBe(true);
      expect(review.rating).toBeGreaterThanOrEqual(1);
      expect(review.rating).toBeLessThanOrEqual(5);
    }
  });

  it('gallery photos are unique per model', () => {
    for (const model of MOCK_MODELS) {
      const urls = model.photos.map((photo) => photo.url);
      expect(new Set(urls).size).toBe(urls.length);
    }
    expect(MOCK_MODELS.find((model) => model.id === 'suzuki-v-strom-sx')!.photos).toHaveLength(3);
  });

  it('reviews come back newest first', async () => {
    const dates = (await fetchBikeReviews('bk-001')).map((review) => review.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe('ImageGallery', () => {
  it('shows a counter and opens the full-screen viewer', async () => {
    const photos = MOCK_MODELS.find((model) => model.id === 'suzuki-v-strom-sx')!.photos;
    await render(
      <Providers>
        <ImageGallery photos={photos} label="Suzuki V-Strom SX" />
      </Providers>,
    );
    expect(screen.getByLabelText('Photo 1 of 3')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: 'View photos full screen' }));
    expect(screen.getByRole('button', { name: 'Close photo viewer' })).toBeTruthy();
    expect(screen.getAllByText(/Wikimedia Commons/).length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByRole('button', { name: 'Close photo viewer' }));
    expect(screen.queryByRole('button', { name: 'Close photo viewer' })).toBeNull();
  });

  it('opens full screen at the tapped photo', async () => {
    const photos = MOCK_MODELS.find((model) => model.id === 'honda-hornet-2')!.photos;
    await render(
      <Providers>
        <ImageGallery photos={photos} label="Honda Hornet 2.0" />
      </Providers>,
    );
    await fireEvent.press(screen.getByRole('imagebutton', { name: /photo 2 of 3/ }));
    expect(screen.getAllByLabelText('Photo 2 of 3').length).toBeGreaterThan(0);
  });

  it('falls back to the placeholder without photos', async () => {
    await render(<ImageGallery photos={[]} label="Bajaj Pulsar N160" />);
    expect(screen.getByLabelText('Bajaj Pulsar N160, no photo yet')).toBeTruthy();
  });
});

describe('BikeDetailView', () => {
  it('shows basic information, pricing, deposit and helmet charges', async () => {
    const bike = (await fetchBike('bk-006'))!; // V-Strom SX
    await renderDetail(bike);

    expect(screen.getByText('Suzuki V-Strom SX')).toBeTruthy();
    expect(screen.getByLabelText('Year: 2024')).toBeTruthy();
    expect(screen.getByLabelText('Transmission: Manual')).toBeTruthy();
    expect(screen.getByLabelText('Mileage (odometer): 3,500 km')).toBeTruthy();
    expect(screen.getByLabelText('Condition: Excellent')).toBeTruthy();

    expect(screen.getByText('৳450')).toBeTruthy();
    expect(screen.getAllByText('৳3,200').length).toBeGreaterThan(0);
    expect(screen.getByText('৳60,000')).toBeTruthy();
    // Deposit is 50% of the rental total; shown for 1 day: 50% of ৳3,200.
    expect(screen.getByText('Security deposit (50%)')).toBeTruthy();
    expect(screen.getByText('৳1,600')).toBeTruthy();
    expect(screen.getByText('Helmets (2 required)')).toBeTruthy();
    expect(screen.getByText('from ৳40/day')).toBeTruthy();
    expect(screen.getByLabelText(/^Booking fee: ৳500/)).toBeTruthy();
  });

  it('hides mileage when the owner did not provide it', async () => {
    const bike = (await fetchBike('bk-017'))!; // FZS V2, no odometer
    await renderDetail(bike, { categoryLabel: 'Naked / Street' });
    expect(screen.queryByText('Mileage (odometer)')).toBeNull();
  });

  it('shows the owner with verification, rating and completed rentals', async () => {
    const bike = (await fetchBike('bk-006'))!;
    await renderDetail(bike);
    expect(screen.getByText('Port City Moto Rentals')).toBeTruthy();
    expect(screen.getByText(/Identity verified by BairHo/)).toBeTruthy();
    expect(screen.getByLabelText('158 completed rentals')).toBeTruthy();
    expect(screen.getByLabelText('Owner rating 4.9 out of 5')).toBeTruthy();
  });

  it('shows description, features, location, conditions, safety and reviews', async () => {
    const bike = (await fetchBike('bk-006'))!;
    await renderDetail(bike);
    expect(screen.getByText(/Adventure-ready V-Strom SX/)).toBeTruthy();
    expect(screen.getByText('Luggage rack')).toBeTruthy();
    expect(screen.getAllByText('Agrabad, Chattogram')).toHaveLength(2); // title row + location card
    expect(screen.getByText(/exact pickup point is shared after your booking/)).toBeTruthy();

    // Rules and safety are folded away until tapped.
    expect(screen.queryByText(/Helmets are mandatory for both rider and passenger/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Rental rules and safety' }));
    expect(screen.getByText(/Helmets are mandatory for both rider and passenger/)).toBeTruthy();
    expect(screen.getByText(/Return the bike with the same fuel level/)).toBeTruthy();
    expect(screen.getByText('Shuvo D.')).toBeTruthy();
    expect(screen.getByText('Based on 12 rentals')).toBeTruthy();
  });

  it('expands reviews when there are more than three', async () => {
    const bike = (await fetchBike('bk-001'))!;
    await renderDetail(bike, { reviews: [...(await fetchBikeReviews('bk-001')), ...(await fetchBikeReviews('bk-002'))] });
    expect(screen.queryByText('Sadia R.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Show all 6 written reviews' }));
    expect(screen.getByText('Sadia R.')).toBeTruthy();
  });

  it('wishlist button reflects and toggles state', async () => {
    const bike = (await fetchBike('bk-006'))!;
    const props = await renderDetail(bike, { isWishlisted: true });
    const heart = screen.getByRole('button', { name: 'Remove from wishlist' });
    expect(heart.props.accessibilityState).toEqual(expect.objectContaining({ selected: true }));
    await fireEvent.press(heart);
    expect(props.onToggleWishlist).toHaveBeenCalledTimes(1);
  });

  it('shares the bike through the system share sheet', async () => {
    const shareSpy = jest.spyOn(Share, 'share').mockResolvedValue({ action: 'sharedAction', activityType: undefined });
    const bike = (await fetchBike('bk-006'))!;
    await renderDetail(bike);
    await fireEvent.press(screen.getByRole('button', { name: 'Share' }));
    expect(shareSpy).toHaveBeenCalledWith({ message: shareMessage(bike) });
    expect(shareMessage(bike)).toContain('Suzuki V-Strom SX');
    expect(shareMessage(bike)).toContain('৳3,200/day');
    shareSpy.mockRestore();
  });

  it('Book Now opens the booking flow for this bike', async () => {
    const bike = (await fetchBike('bk-006'))!;
    await renderDetail(bike);
    await fireEvent.press(screen.getByRole('button', { name: 'Book Now' }));
    expect(startBooking).toHaveBeenCalledWith('bk-006');
    expect(screen.queryByText('Booking opens soon')).toBeNull();
  });

  it('Book Now is disabled for bikes that are not available', async () => {
    const bike = (await fetchBike('bk-003'))!; // booked
    await renderDetail(bike);
    expect(screen.getByRole('button', { name: 'Not available now' }).props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true }),
    );
  });

  it('Contact owner explains privacy rules', async () => {
    const bike = (await fetchBike('bk-006'))!;
    await renderDetail(bike);
    await fireEvent.press(screen.getByRole('button', { name: 'Contact owner' }));
    expect(screen.getByText('Contact Port City Moto Rentals')).toBeTruthy();
    expect(screen.getByText(/phone numbers are shared only after a booking is confirmed/)).toBeTruthy();
  });
});

describe('wishlist', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
  });

  it('toggles and saves to the device', async () => {
    const { result } = await renderHook(() => useWishlist(), { wrapper: WishlistProvider });
    expect(result.current.has('bk-001')).toBe(false);

    await act(async () => result.current.toggle('bk-001'));
    expect(result.current.has('bk-001')).toBe(true);
    expect(JSON.parse((await AsyncStorage.getItem(WISHLIST_STORAGE_KEY))!)).toEqual(['bk-001']);

    await act(async () => result.current.toggle('bk-001'));
    expect(result.current.has('bk-001')).toBe(false);
  });

  it('loads saved bikes on start', async () => {
    await AsyncStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(['bk-006']));
    const { result } = await renderHook(() => useWishlist(), { wrapper: WishlistProvider });
    await act(async () => {});
    expect(result.current.ids).toEqual(['bk-006']);
  });
});


describe('BikeInfoCard', () => {
  it('shows key rows first and the rest on demand, with a dash for unknown specs', async () => {
    const bike = (await fetchBike('bk-006'))!; // V-Strom SX
    await render(<BikeInfoCard bike={bike} categoryLabel="Adventure / Touring" />);

    expect(screen.getByLabelText('Max power: 26.1 bhp @ 9,300 rpm')).toBeTruthy();
    expect(screen.queryByLabelText('Max torque: 22.2 Nm @ 7,300 rpm')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: /Show all details/ }));
    expect(screen.getByLabelText('Max torque: 22.2 Nm @ 7,300 rpm')).toBeTruthy();
    expect(screen.getByLabelText('Kerb weight: 167 kg')).toBeTruthy();
    expect(screen.getByLabelText('ABS: Dual-channel')).toBeTruthy();
    expect(screen.getByLabelText('Brand: Suzuki')).toBeTruthy();
    expect(screen.getByText('Source: BikeBD')).toBeTruthy();
  });

  it('marks unknown figures instead of guessing', async () => {
    const bike = (await fetchBike('bk-017'))!; // FZS V2: no published specs
    await render(<BikeInfoCard bike={bike} categoryLabel="Naked / Street" />);
    await fireEvent.press(screen.getByRole('button', { name: /Show all details/ }));
    expect(screen.getByLabelText('Max power: not available')).toBeTruthy();
    expect(screen.getByLabelText('Fuel tank: not available')).toBeTruthy();
  });
});

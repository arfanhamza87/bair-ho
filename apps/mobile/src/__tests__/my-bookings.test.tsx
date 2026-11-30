import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { fetchBikes, fetchRentalSettings } from '@/features/bikes/api';
import { fetchHelmets } from '@/features/helmets/api';
import { fetchSampleBookingSpecs } from '@/features/my-bookings/api';
import { bookingsStorageKey, BookingsProvider, useMyBookings } from '@/features/my-bookings/BookingsProvider';
import { BookingDetailView } from '@/features/my-bookings/components/BookingDetailView';
import { MyBookingsView } from '@/features/my-bookings/components/MyBookingsView';
import { WriteReviewView } from '@/features/my-bookings/components/ReviewViews';
import {
  bookingStatus,
  bookingsForTab,
  buildSampleBookings,
  canCancel,
  canReview,
  toStoredBooking,
  validateReview,
  type BookingTab,
  type StoredBooking,
} from '@/features/my-bookings/model';
import { deriveNotifications } from '@/features/notifications/derive';
import { PersonalInfoView } from '@/features/profile/components/PersonalInfoView';
import { INITIAL_VERIFICATION } from '@/features/verification/model';
import type { Bike, RentalSettings } from '@/types/bike';
import type { Helmet } from '@/types/helmet';

jest.mock('@/features/auth/AuthProvider', () => ({
  useAuth: () => ({ session: { user: { id: 'user-1' } } }),
}));

const metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};
const NOW = new Date(2026, 11, 1, 9, 0);
const button = (name: string | RegExp) => screen.getByRole('button', { name });

let bikes: Bike[];
let settings: RentalSettings;
let helmets: Helmet[];
let samples: StoredBooking[];
const sample = (id: string) => samples.find((booking) => booking.id === id)!;

beforeAll(async () => {
  bikes = await fetchBikes();
  settings = await fetchRentalSettings();
  helmets = await fetchHelmets();
  samples = buildSampleBookings(fetchSampleBookingSpecs(), NOW, bikes, helmets, settings);
});

describe('booking status rules', () => {
  it('sample bookings cover every tab', () => {
    const count = (tab: BookingTab) => bookingsForTab(samples, tab, NOW).length;
    expect([count('upcoming'), count('active'), count('completed'), count('cancelled')]).toEqual([2, 1, 2, 1]);
  });

  it('status follows the dates, and cancelled wins', () => {
    const booking = sample('sample-1'); // pickup in 3 days
    expect(bookingStatus(booking, NOW)).toBe('upcoming');
    expect(bookingStatus(booking, new Date(booking.pickupAt))).toBe('active');
    expect(bookingStatus(booking, new Date(booking.returnAt))).toBe('completed');
    expect(bookingStatus({ ...booking, cancelledAt: NOW.toISOString() }, NOW)).toBe('cancelled');
  });

  it('upcoming is sorted soonest first, completed newest first', () => {
    expect(bookingsForTab(samples, 'upcoming', NOW).map((b) => b.id)).toEqual(['sample-2', 'sample-1']);
    expect(bookingsForTab(samples, 'completed', NOW).map((b) => b.id)).toEqual(['sample-4', 'sample-5']);
  });

  it('only upcoming bookings can be cancelled; completed ones can be reviewed once', () => {
    expect(canCancel(sample('sample-1'), NOW)).toBe(true);
    expect(canCancel(sample('sample-3'), NOW)).toBe(false);
    expect(canReview(sample('sample-4'), [], NOW)).toBe(true);
    const review = { bookingId: 'sample-4', bikeId: 'bk-006', rating: 5, text: 'Great bike', createdAt: NOW.toISOString() };
    expect(canReview(sample('sample-4'), [review], NOW)).toBe(false);
    expect(canReview(sample('sample-1'), [], NOW)).toBe(false);
  });

  it('validates reviews', () => {
    expect(validateReview(0, 'A very good ride')).toBe('Choose a star rating.');
    expect(validateReview(4, 'Nice')).toBe('Write at least 10 characters.');
    expect(validateReview(4, 'A very good ride')).toBeNull();
  });

  it('converts a confirmed booking for storage', () => {
    const base = sample('sample-1');
    const stored = toStoredBooking({
      reference: 'BH-261201-7KQ4',
      createdAt: NOW,
      agreementAcceptedAt: NOW,
      quote: base.quote,
      draft: {
        bikeId: 'bk-004',
        period: 'day',
        pickupAt: new Date(base.pickupAt),
        returnAt: new Date(base.returnAt),
        delivery: false,
        deliveryAddress: 'ignored when not delivering',
        helmets: base.helmets,
      },
    });
    expect(stored).toEqual(
      expect.objectContaining({ id: 'BH-261201-7KQ4', bikeId: 'bk-004', deliveryAddress: '', cancelledAt: null, sample: false }),
    );
  });
});

describe('notifications', () => {
  it('are built from bookings and verification, newest first, never in the future', () => {
    const later = new Date(NOW.getTime() + 8 * 60 * 60 * 1000); // 17:00, sample-2 picks up in 22h
    const items = deriveNotifications(
      samples,
      [],
      { ...INITIAL_VERIFICATION, status: 'pending', submittedAt: new Date(2026, 10, 30).toISOString() },
      () => 'Bike',
      later,
    );
    const kinds = items.map((item) => item.kind);
    expect(kinds).toContain('pickup_soon');
    expect(kinds).toContain('trip_started'); // sample-3 is active
    expect(kinds).toContain('review_request');
    expect(kinds).toContain('booking_cancelled');
    expect(kinds).toContain('verification_submitted');
    expect(items.every((item) => new Date(item.at) <= later)).toBe(true);
    // Only sample-2 is within 24 hours of pickup.
    expect(items.filter((item) => item.kind === 'pickup_soon').map((item) => item.bookingId)).toEqual(['sample-2']);
    const times = items.map((item) => new Date(item.at).getTime());
    expect([...times].sort((a, b) => b - a)).toEqual(times);
  });
});

describe('MyBookingsView', () => {
  function Harness({ onOpen }: { onOpen: (id: string) => void }) {
    const [tab, setTab] = useState<BookingTab>('upcoming');
    return (
      <MyBookingsView
        bookings={samples}
        bikes={bikes}
        now={NOW}
        tab={tab}
        onChangeTab={setTab}
        onOpenBooking={onOpen}
        onExplore={() => undefined}
      />
    );
  }

  it('switches tabs and opens a booking', async () => {
    const onOpen = jest.fn();
    await render(<Harness onOpen={onOpen} />);
    expect(screen.getAllByText('Upcoming').length).toBeGreaterThan(1); // tab + badges
    await fireEvent.press(screen.getByRole('tab', { name: 'Cancelled, 1' }));
    expect(screen.getByRole('tab', { name: 'Cancelled, 1' }).props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true }),
    );
    const cards = screen.getAllByRole('button').filter((node) => String(node.props.accessibilityLabel).includes('Cancelled,'));
    expect(cards).toHaveLength(1);
    await fireEvent.press(cards[0]!);
    expect(onOpen).toHaveBeenCalledWith('sample-6');
  });

  it('shows an empty state for a tab with no bookings', async () => {
    await render(
      <MyBookingsView bookings={[]} bikes={bikes} now={NOW} tab="active" onChangeTab={() => undefined} onOpenBooking={() => undefined} onExplore={() => undefined} />,
    );
    expect(screen.getByText('No active bookings')).toBeTruthy();
  });
});

describe('BookingDetailView', () => {
  const renderDetail = (id: string, extra: Partial<React.ComponentProps<typeof BookingDetailView>> = {}) => {
    const booking = sample(id);
    return render(
      <SafeAreaProvider initialMetrics={metrics}>
        <BookingDetailView
          booking={booking}
          bike={bikes.find((bike) => bike.id === booking.bikeId)!}
          settings={settings}
          status={bookingStatus(booking, NOW)}
          helmetDescription="2 × Open Face City (M)"
          review={undefined}
          onViewBike={() => undefined}
          onBack={() => undefined}
          {...extra}
        />
      </SafeAreaProvider>,
    );
  };

  it('shows the reference, helmets, price breakdown, terms and a cancel action', async () => {
    const onCancel = jest.fn();
    await renderDetail('sample-1', { onCancel });
    expect(screen.getByLabelText('Booking reference: BH-SAMPLE-1')).toBeTruthy();
    expect(screen.getByLabelText('Helmets (rider + passenger): 2 × Open Face City (M)')).toBeTruthy();
    expect(screen.getByText('Security deposit (refundable)')).toBeTruthy();
    await fireEvent.press(button('Rental terms'));
    expect(screen.getByText(/Helmets are mandatory/)).toBeTruthy();
    await fireEvent.press(button('Cancel booking'));
    expect(onCancel).toHaveBeenCalled();
  });

  it('shows the cancellation notice for a cancelled booking', async () => {
    await renderDetail('sample-6');
    // sample-6 was cancelled exactly 24 hours before pickup: full refund.
    expect(screen.getByText(/full refund, cancelled 24\+ hours before pickup/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Cancel booking' })).toBeNull();
  });
});

describe('WriteReviewView', () => {
  it('requires a rating and some text, then submits', async () => {
    const onSubmit = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <WriteReviewView bike={bikes[0]!} onSubmit={onSubmit} />
      </SafeAreaProvider>,
    );
    await fireEvent.press(button('Submit review'));
    expect(screen.getByText('Choose a star rating.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: '4 stars' }));
    await fireEvent.changeText(screen.getByLabelText('Your review'), '  Clean bike, smooth handover.  ');
    await fireEvent.press(button('Submit review'));
    expect(onSubmit).toHaveBeenCalledWith(4, 'Clean bike, smooth handover.');
  });
});

describe('PersonalInfoView', () => {
  it('validates the email and saves a normalised name and email', async () => {
    const onSave = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={metrics}>
        <PersonalInfoView
          fullName="Rahim Uddin"
          email={null}
          phone="8801712345678"
          photoUri={null}
          saving={false}
          saveError={null}
          saved={false}
          onSave={onSave}
          onChangePhoto={() => undefined}
          onRemovePhoto={() => undefined}
        />
      </SafeAreaProvider>,
    );
    // Nothing changed yet: save is disabled.
    expect(button('Save changes').props.accessibilityState).toEqual(expect.objectContaining({ disabled: true }));
    await fireEvent.changeText(screen.getByLabelText('Email (optional)'), 'not-an-email');
    await fireEvent.press(button('Save changes'));
    expect(screen.getByText(/Enter a valid email address/)).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByLabelText('Email (optional)'), ' Rahim@Example.com ');
    await fireEvent.press(button('Save changes'));
    expect(onSave).toHaveBeenCalledWith({ full_name: 'Rahim Uddin', email: 'rahim@example.com' });
    expect(screen.getByLabelText('Mobile number').props.editable).toBe(false);
  });
});

describe('BookingsProvider', () => {
  function Probe() {
    const { bookings, ready, addBooking, cancel } = useMyBookings();
    const own = bookings.filter((booking) => !booking.sample);
    return (
      <>
        <Text>{ready ? `ready:${own.length}:${bookings.length}` : 'loading'}</Text>
        <Text>{own[0]?.cancelledAt ? 'own-cancelled' : 'own-open'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="add" onPress={() => addBooking({ ...sample('sample-1'), id: 'BH-X', reference: 'BH-X', sample: false })} />
        <Pressable accessibilityRole="button" accessibilityLabel="cancel" onPress={() => cancel('BH-X')} />
      </>
    );
  }

  it('adds and cancels bookings and saves them per account', async () => {
    await AsyncStorage.clear();
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await render(
      <QueryClientProvider client={client}>
        <BookingsProvider>
          <Probe />
        </BookingsProvider>
      </QueryClientProvider>,
    );
    expect(await screen.findByText('ready:0:6')).toBeTruthy();
    await fireEvent.press(button('add'));
    expect(screen.getByText('ready:1:7')).toBeTruthy();
    await fireEvent.press(button('cancel'));
    expect(screen.getByText('own-cancelled')).toBeTruthy();
    await act(async () => undefined);
    const saved = JSON.parse((await AsyncStorage.getItem(bookingsStorageKey('user-1'))) ?? '{}');
    expect(saved.bookings).toHaveLength(1);
    expect(Object.keys(saved.cancelled)).toEqual(['BH-X']);
  });
});

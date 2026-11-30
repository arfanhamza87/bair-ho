import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/features/auth/AuthProvider';
import { useBikes, useRentalSettings } from '@/features/bikes/hooks';
import { useHelmets } from '@/features/helmets/api';

import { fetchSampleBookingSpecs } from './api';
import { buildSampleBookings, type MyReview, type StoredBooking } from './model';

/** Saved per account on this device (no server yet). */
export const bookingsStorageKey = (userId: string) => `bairho.bookings.v1.${userId}`;

interface SavedData {
  /** Bookings made in the app, newest first. */
  bookings: StoredBooking[];
  /** Cancellation times keyed by booking id (covers sample bookings too). */
  cancelled: Record<string, string>;
  reviews: MyReview[];
}

const EMPTY: SavedData = { bookings: [], cancelled: {}, reviews: [] };

interface BookingsState {
  /** True once this account's saved data has been read. */
  ready: boolean;
  /** Bookings made in the app plus sample bookings, with cancellations applied. */
  bookings: StoredBooking[];
  reviews: MyReview[];
  find: (id: string) => StoredBooking | undefined;
  addBooking: (booking: StoredBooking) => void;
  cancel: (id: string) => void;
  addReview: (review: MyReview) => void;
}

const BookingsContext = createContext<BookingsState | null>(null);

function parse(saved: string | null): SavedData {
  if (!saved) return EMPTY;
  try {
    const value = JSON.parse(saved) as Partial<SavedData>;
    return {
      bookings: Array.isArray(value.bookings) ? value.bookings : [],
      cancelled: value.cancelled && typeof value.cancelled === 'object' ? value.cancelled : {},
      reviews: Array.isArray(value.reviews) ? value.reviews : [],
    };
  } catch {
    return EMPTY;
  }
}

export function BookingsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  // Guests can go through the booking flow too; their bookings are kept under "guest".
  const owner = session?.user.id ?? 'guest';
  const [store, setStore] = useState<{ owner: string; data: SavedData; ready: boolean }>({
    owner,
    data: EMPTY,
    ready: false,
  });

  // A different account: forget the previous one's data straight away (during render),
  // then load this account's saved data.
  if (store.owner !== owner) setStore({ owner, data: EMPTY, ready: false });

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(bookingsStorageKey(owner))
      .catch(() => null)
      .then((saved) => {
        if (active) setStore({ owner, data: parse(saved), ready: true });
      });
    return () => {
      active = false;
    };
  }, [owner]);

  const bikes = useBikes();
  const helmets = useHelmets();
  const settings = useRentalSettings();
  const samples = useMemo(
    () =>
      bikes.data && helmets.data && settings.data
        ? buildSampleBookings(fetchSampleBookingSpecs(), new Date(), bikes.data, helmets.data, settings.data)
        : [],
    [bikes.data, helmets.data, settings.data],
  );

  const bookings = useMemo(
    () =>
      [...store.data.bookings, ...samples].map((booking) => {
        const cancelledAt = store.data.cancelled[booking.id];
        return cancelledAt && !booking.cancelledAt ? { ...booking, cancelledAt } : booking;
      }),
    [store.data, samples],
  );

  function save(change: (data: SavedData) => SavedData) {
    setStore((current) => {
      const data = change(current.data);
      AsyncStorage.setItem(bookingsStorageKey(current.owner), JSON.stringify(data)).catch(() => undefined);
      return { ...current, data };
    });
  }

  const value: BookingsState = {
    ready: store.ready,
    bookings,
    reviews: store.data.reviews,
    find: (id) => bookings.find((booking) => booking.id === id),
    addBooking: (booking) =>
      save((data) => ({ ...data, bookings: [booking, ...data.bookings.filter((item) => item.id !== booking.id)] })),
    cancel: (id) => save((data) => ({ ...data, cancelled: { ...data.cancelled, [id]: new Date().toISOString() } })),
    addReview: (review) =>
      save((data) => ({
        ...data,
        reviews: [review, ...data.reviews.filter((item) => item.bookingId !== review.bookingId)],
      })),
  };

  return <BookingsContext value={value}>{children}</BookingsContext>;
}

export function useMyBookings(): BookingsState {
  const context = use(BookingsContext);
  if (!context) throw new Error('useMyBookings must be used inside <BookingsProvider>');
  return context;
}

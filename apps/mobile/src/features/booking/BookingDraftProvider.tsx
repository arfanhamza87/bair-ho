import type { Quote, RentalPeriod } from '@bairho/shared';
import { createContext, use, useState, type ReactNode } from 'react';

export type HelmetSize = 'S' | 'M' | 'L' | 'XL';
export const HELMET_SIZES: readonly HelmetSize[] = ['S', 'M', 'L', 'XL'];

export interface BookingDraft {
  bikeId: string;
  period: RentalPeriod | null;
  pickupAt: Date | null;
  returnAt: Date | null;
  delivery: boolean;
  deliveryAddress: string;
  riderHelmetSize: HelmetSize | null;
  passengerHelmetSize: HelmetSize | null;
}

export interface ConfirmedBooking {
  reference: string;
  createdAt: Date;
  draft: BookingDraft;
  quote: Quote;
}

interface BookingState {
  draft: BookingDraft | null;
  confirmed: ConfirmedBooking | null;
  /** Start (or resume) a draft for a bike. A different bike starts fresh. */
  start: (bikeId: string) => void;
  update: (patch: Partial<BookingDraft>) => void;
  confirm: (booking: ConfirmedBooking) => void;
}

export function emptyDraft(bikeId: string): BookingDraft {
  return {
    bikeId,
    period: null,
    pickupAt: null,
    returnAt: null,
    delivery: false,
    deliveryAddress: '',
    riderHelmetSize: null,
    passengerHelmetSize: null,
  };
}

const BookingContext = createContext<BookingState | null>(null);

/**
 * Booking flow state (form → review → success), kept in memory only.
 * Frontend preview: nothing is saved to a server and no payment is taken.
 */
export function BookingDraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedBooking | null>(null);

  const value: BookingState = {
    draft,
    confirmed,
    start: (bikeId) => {
      setConfirmed(null);
      setDraft((current) => (current && current.bikeId === bikeId ? current : emptyDraft(bikeId)));
    },
    update: (patch) => setDraft((current) => (current ? { ...current, ...patch } : current)),
    confirm: (booking) => {
      setConfirmed(booking);
      setDraft(null);
    },
  };

  return <BookingContext value={value}>{children}</BookingContext>;
}

export function useBookingDraft(): BookingState {
  const context = use(BookingContext);
  if (!context) throw new Error('useBookingDraft must be used inside <BookingDraftProvider>');
  return context;
}

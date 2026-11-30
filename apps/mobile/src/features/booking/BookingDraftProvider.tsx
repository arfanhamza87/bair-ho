import type { Quote, RentalPeriod } from '@bairho/shared';
import { createContext, use, useState, type ReactNode } from 'react';

import type { HelmetSelection } from '@/types/helmet';

export interface BookingDraft {
  bikeId: string;
  period: RentalPeriod | null;
  pickupAt: Date | null;
  returnAt: Date | null;
  delivery: boolean;
  deliveryAddress: string;
  /** Chosen helmets; exactly 2 (rider + passenger) are required. */
  helmets: HelmetSelection[];
}

export interface ConfirmedBooking {
  reference: string;
  createdAt: Date;
  draft: BookingDraft;
  quote: Quote;
  /** When the rider accepted the safety agreement. */
  agreementAcceptedAt: Date;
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
    helmets: [],
  };
}

const BookingContext = createContext<BookingState | null>(null);

/**
 * Booking flow state (form → helmets → review → safety agreement → success),
 * kept in memory only. Frontend preview: nothing is saved and no payment is taken.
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

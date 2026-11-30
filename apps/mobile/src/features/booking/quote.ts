import { calculateQuote, type Quote } from '@bairho/shared';

import type { Bike, RentalSettings } from '@/types/bike';

import type { BookingDraft } from './BookingDraftProvider';

/** Live quote for a draft, or null until period, pickup and return are set and in order. */
export function quoteForDraft(
  draft: BookingDraft,
  bike: Bike,
  settings: RentalSettings,
): Quote | null {
  if (!draft.period || !draft.pickupAt || !draft.returnAt) return null;
  if (draft.returnAt.getTime() <= draft.pickupAt.getTime()) return null;
  return calculateQuote({
    pricing: bike.pricing,
    period: draft.period,
    pickupAt: draft.pickupAt,
    returnAt: draft.returnAt,
    helmets: settings.helmetsPerBooking,
    helmetFeePerDay: settings.helmetFeePerDay,
    delivery: draft.delivery,
    deliveryFee: settings.deliveryFee,
    depositRate: settings.depositRate,
    serviceFee: settings.serviceFee,
  });
}

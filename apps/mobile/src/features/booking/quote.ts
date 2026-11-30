import { calculateQuote, validateBooking, type BookingErrors, type Quote } from '@bairho/shared';

import { dailyTotal, totalQuantity } from '@/features/helmets/selection';
import type { Bike, RentalSettings } from '@/types/bike';
import type { Helmet } from '@/types/helmet';

import type { BookingDraft } from './BookingDraftProvider';

/** Validate a draft with the shared booking rules. */
export function validateDraft(draft: BookingDraft, now: Date): BookingErrors {
  return validateBooking({ ...draft, helmetCount: totalQuantity(draft.helmets) }, now);
}

/** Live quote for a draft, or null until period, pickup and return are set and in order. */
export function quoteForDraft(
  draft: BookingDraft,
  bike: Bike,
  settings: RentalSettings,
  helmets: readonly Helmet[],
): Quote | null {
  if (!draft.period || !draft.pickupAt || !draft.returnAt) return null;
  if (draft.returnAt.getTime() <= draft.pickupAt.getTime()) return null;
  return calculateQuote({
    pricing: bike.pricing,
    period: draft.period,
    pickupAt: draft.pickupAt,
    returnAt: draft.returnAt,
    helmetDailyTotal: dailyTotal(draft.helmets, helmets),
    delivery: draft.delivery,
    deliveryFee: settings.deliveryFee,
    depositRate: settings.depositRate,
    serviceFee: settings.serviceFee,
  });
}

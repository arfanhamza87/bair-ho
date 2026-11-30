/**
 * Booking rules: price quote, validation and reference numbers.
 * Pure functions shared by the app and the future server, so both enforce the
 * same rules. All money is whole taka.
 */
import { securityDeposit } from './pricing';

export type RentalPeriod = 'hour' | 'day' | 'month';

export interface PeriodPricing {
  hour: number;
  day: number;
  month: number;
}

/** Booking constraints. Handover hours 7 AM–10 PM confirmed by the owner (BairHo staff do handovers). */
export const BOOKING_RULES = {
  /** Earliest pickup: this many minutes from now. */
  minLeadMinutes: 60,
  /** Latest pickup: this many days ahead. */
  maxAdvanceDays: 60,
  /** Handover window, 24h clock: [openHour, closeHour] inclusive of :00 at close. */
  openHour: 7,
  closeHour: 22,
  /** Time slots step in minutes. */
  slotMinutes: 30,
  /** Hourly rentals: 1 to 23 hours (24h or more should be daily). */
  maxHourlyHours: 23,
  /** Daily rentals: 1 to 29 days (30+ should be monthly). */
  maxDailyDays: 29,
  /** Monthly rentals: at least 30 days, up to 6 months. */
  monthDays: 30,
  maxMonths: 6,
} as const;

/** Helmets required on every booking: rider + passenger (owner decision). */
export const REQUIRED_HELMETS = 2;

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** Number of billable units for a period: hours, days or 30-day months (rounded up). */
export function billableUnits(period: RentalPeriod, pickupAt: Date, returnAt: Date): number {
  const ms = returnAt.getTime() - pickupAt.getTime();
  if (ms <= 0) return 0;
  const unitMs = period === 'hour' ? HOUR_MS : period === 'day' ? DAY_MS : BOOKING_RULES.monthDays * DAY_MS;
  return Math.ceil(ms / unitMs);
}

/** Calendar days the bike (and helmets) are out, rounded up; at least 1. */
export function billableDays(pickupAt: Date, returnAt: Date): number {
  return Math.max(1, Math.ceil((returnAt.getTime() - pickupAt.getTime()) / DAY_MS));
}

export interface QuoteInput {
  pricing: PeriodPricing;
  period: RentalPeriod;
  pickupAt: Date;
  returnAt: Date;
  /** Sum of the daily prices of the chosen helmets (e.g. ৳60 + ৳40). */
  helmetDailyTotal: number;
  delivery: boolean;
  deliveryFee: number;
  depositRate: number;
  /** Flat renter service fee per booking, in taka (non-refundable). */
  serviceFee: number;
}

export interface Quote {
  /** Billable hours, days or months for the chosen period. */
  units: number;
  /** Calendar days the bike and helmets are out (helmets are charged per day). */
  days: number;
  rentalCharge: number;
  helmetCharge: number;
  deliveryCharge: number;
  serviceFee: number;
  /** Rental + helmets + delivery + service fee. Not refundable. */
  nonRefundableTotal: number;
  /** Refundable security deposit (share of the rental charge). */
  deposit: number;
  /** Everything paid now: non-refundable charges + refundable deposit. */
  totalPayable: number;
}

export function calculateQuote(input: QuoteInput): Quote {
  const units = billableUnits(input.period, input.pickupAt, input.returnAt);
  const rentalCharge = units * input.pricing[input.period];
  const days = units > 0 ? billableDays(input.pickupAt, input.returnAt) : 0;
  const helmetCharge = input.helmetDailyTotal * days;
  const deliveryCharge = input.delivery && units > 0 ? input.deliveryFee : 0;
  const serviceFee = units > 0 ? input.serviceFee : 0;
  const nonRefundableTotal = rentalCharge + helmetCharge + deliveryCharge + serviceFee;
  const deposit = securityDeposit(rentalCharge, input.depositRate);
  return {
    units,
    days,
    rentalCharge,
    helmetCharge,
    deliveryCharge,
    serviceFee,
    nonRefundableTotal,
    deposit,
    totalPayable: nonRefundableTotal + deposit,
  };
}

// ---------------------------------------------------------------------------
// Validation
// ---------------------------------------------------------------------------

export interface BookingDraftInput {
  period: RentalPeriod | null;
  pickupAt: Date | null;
  returnAt: Date | null;
  /** Number of helmets chosen (rider + passenger = 2 required). */
  helmetCount: number;
  delivery: boolean;
  deliveryAddress: string;
}

export type BookingField = 'period' | 'pickup' | 'return' | 'helmets' | 'address';
export type BookingErrors = Partial<Record<BookingField, string>>;

const minutesOfDay = (date: Date) => date.getHours() * 60 + date.getMinutes();

/** True if the time is inside the handover window (07:00–22:00 inclusive). */
export function isWithinOperatingHours(date: Date): boolean {
  const minutes = minutesOfDay(date);
  return minutes >= BOOKING_RULES.openHour * 60 && minutes <= BOOKING_RULES.closeHour * 60;
}

export function validateBooking(draft: BookingDraftInput, now: Date): BookingErrors {
  const errors: BookingErrors = {};
  const { period, pickupAt, returnAt } = draft;

  if (!period) errors.period = 'Choose hourly, daily or monthly rental.';

  if (!pickupAt) {
    errors.pickup = 'Choose a pickup date and time.';
  } else if (Number.isNaN(pickupAt.getTime())) {
    errors.pickup = 'That pickup date is not valid.';
  } else if (pickupAt.getTime() < now.getTime() + BOOKING_RULES.minLeadMinutes * 60_000) {
    errors.pickup = 'Pickup must be at least 1 hour from now.';
  } else if (pickupAt.getTime() > now.getTime() + BOOKING_RULES.maxAdvanceDays * DAY_MS) {
    errors.pickup = `You can book up to ${BOOKING_RULES.maxAdvanceDays} days ahead.`;
  } else if (!isWithinOperatingHours(pickupAt)) {
    errors.pickup = 'Pickup must be between 7:00 AM and 10:00 PM.';
  }

  if (!returnAt) {
    errors.return = 'Choose a return date and time.';
  } else if (Number.isNaN(returnAt.getTime())) {
    errors.return = 'That return date is not valid.';
  } else if (pickupAt && !errors.pickup && returnAt.getTime() <= pickupAt.getTime()) {
    errors.return = 'Return must be after pickup.';
  } else if (!isWithinOperatingHours(returnAt)) {
    errors.return = 'Return must be between 7:00 AM and 10:00 PM.';
  } else if (pickupAt && period && !errors.pickup) {
    const hours = (returnAt.getTime() - pickupAt.getTime()) / HOUR_MS;
    if (period === 'hour' && hours > BOOKING_RULES.maxHourlyHours) {
      errors.return = 'Hourly rentals are up to 23 hours. Choose Daily for longer trips.';
    } else if (period === 'day' && hours > BOOKING_RULES.maxDailyDays * 24) {
      errors.return = 'Daily rentals are up to 29 days. Choose Monthly for longer rentals.';
    } else if (period === 'month' && hours < BOOKING_RULES.monthDays * 24) {
      errors.return = 'Monthly rentals are at least 30 days. Choose Daily for shorter trips.';
    } else if (period === 'month' && hours > BOOKING_RULES.maxMonths * BOOKING_RULES.monthDays * 24) {
      errors.return = 'Monthly rentals are up to 6 months.';
    }
  }

  if (draft.helmetCount !== REQUIRED_HELMETS) {
    errors.helmets = 'Choose 2 helmets, one for the rider and one for the passenger. Both are required.';
  }

  if (draft.delivery && draft.deliveryAddress.trim().length < 10) {
    errors.address = 'Enter the full delivery address (house, road, area).';
  }

  return errors;
}

// ---------------------------------------------------------------------------
// Reference numbers
// ---------------------------------------------------------------------------

/** No 0/O, 1/I/L, to keep references easy to read over the phone. */
const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

/**
 * Human-friendly booking reference, e.g. "BH-261201-7KQ4" (BH-YYMMDD-XXXX).
 * `random` returns a number in [0, 1); injectable for tests.
 */
export function generateBookingReference(date: Date, random: () => number = Math.random): string {
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += REFERENCE_ALPHABET[Math.floor(random() * REFERENCE_ALPHABET.length)];
  }
  return `BH-${yy}${mm}${dd}-${suffix}`;
}

// ---------------------------------------------------------------------------
// Cancellation and refunds (owner decision, 2026-11-30)
// ---------------------------------------------------------------------------

export const CANCELLATION_POLICY = {
  /** Cancelling at least this many hours before pickup refunds all charges. */
  fullRefundHours: 24,
  /** Share of the charges refunded when cancelling later than that (before pickup). */
  lateRefundRate: 0.5,
} as const;

export interface Refund {
  /** True when cancelled at least `fullRefundHours` before pickup. */
  full: boolean;
  /** Charges returned (rental, helmets, delivery and service fee). */
  chargesRefund: number;
  /** The security deposit is always returned in full on cancellation. */
  depositRefund: number;
  total: number;
}

/**
 * Refund for a booking cancelled before pickup. The deposit always comes back;
 * the charges (including the service fee) are refunded in full 24 h or more before
 * pickup, otherwise 50% (rounded down to whole taka).
 */
export function refundForCancellation(quote: Quote, pickupAt: Date, cancelledAt: Date): Refund {
  const hoursBefore = (pickupAt.getTime() - cancelledAt.getTime()) / HOUR_MS;
  const full = hoursBefore >= CANCELLATION_POLICY.fullRefundHours;
  const chargesRefund = full
    ? quote.nonRefundableTotal
    : Math.floor(quote.nonRefundableTotal * CANCELLATION_POLICY.lateRefundRate);
  return { full, chargesRefund, depositRefund: quote.deposit, total: chargesRefund + quote.deposit };
}

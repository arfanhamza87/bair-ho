import {
  billableDays,
  billableUnits,
  calculateQuote,
  generateBookingReference,
  isWithinOperatingHours,
  refundForCancellation,
  validateBooking,
  type BookingDraftInput,
} from '@bairho/shared';

const at = (day: number, hour: number, minute = 0) => new Date(2026, 11, day, hour, minute); // December 2026
const NOW = at(1, 9); // Tue 1 Dec 2026, 09:00
const pricing = { hour: 180, day: 1200, month: 24000 };
const base = {
  pricing,
  helmetDailyTotal: 100, // e.g. ৳60 + ৳40 helmets
  delivery: false,
  deliveryFee: 150,
  depositRate: 0.5,
  serviceFee: 0,
};

describe('billable units', () => {
  it('rounds partial hours, days and 30-day months up', () => {
    expect(billableUnits('hour', at(2, 10), at(2, 12, 30))).toBe(3);
    expect(billableUnits('day', at(2, 10), at(4, 10))).toBe(2);
    expect(billableUnits('day', at(2, 10), at(4, 11))).toBe(3);
    expect(billableUnits('month', at(2, 10), new Date(2027, 0, 2, 10))).toBe(2); // 31 days → 2 months
    expect(billableUnits('day', at(2, 10), at(2, 9))).toBe(0);
  });

  it('counts helmet days, at least one', () => {
    expect(billableDays(at(2, 10), at(2, 13))).toBe(1);
    expect(billableDays(at(2, 10), at(5, 10))).toBe(3);
  });
});

describe('calculateQuote', () => {
  it('daily rental with pickup', () => {
    const quote = calculateQuote({ ...base, period: 'day', pickupAt: at(2, 10), returnAt: at(4, 10) });
    expect(quote).toEqual({
      units: 2,
      days: 2,
      rentalCharge: 2400,
      helmetCharge: 200, // (৳60 + ৳40) × 2 days
      deliveryCharge: 0,
      serviceFee: 0,
      nonRefundableTotal: 2600,
      deposit: 1200, // 50% of the rental charge
      totalPayable: 3800,
    });
  });

  it('hourly rental with delivery charges one helmet day and the delivery fee', () => {
    const quote = calculateQuote({ ...base, delivery: true, period: 'hour', pickupAt: at(2, 10), returnAt: at(2, 14) });
    expect(quote.rentalCharge).toBe(720);
    expect(quote.helmetCharge).toBe(100);
    expect(quote.deliveryCharge).toBe(150);
    expect(quote.deposit).toBe(360);
    expect(quote.totalPayable).toBe(720 + 100 + 150 + 360);
  });

  it('adds the flat ৳500 service fee once per booking, outside the deposit', () => {
    const daily = calculateQuote({ ...base, serviceFee: 500, period: 'day', pickupAt: at(2, 10), returnAt: at(3, 10) });
    expect(daily.serviceFee).toBe(500);
    expect(daily.nonRefundableTotal).toBe(1200 + 100 + 500);
    expect(daily.deposit).toBe(600); // still 50% of the rental charge only
    const monthly = calculateQuote({ ...base, serviceFee: 500, period: 'month', pickupAt: at(2, 10), returnAt: new Date(2027, 0, 1, 10) });
    expect(monthly.serviceFee).toBe(500);
  });

  it('deposit is refundable and never part of the non-refundable total', () => {
    const quote = calculateQuote({ ...base, period: 'month', pickupAt: at(2, 10), returnAt: new Date(2027, 0, 1, 10) });
    expect(quote.totalPayable - quote.nonRefundableTotal).toBe(quote.deposit);
  });
});

describe('validateBooking', () => {
  const valid: BookingDraftInput = {
    period: 'day',
    pickupAt: at(2, 10),
    returnAt: at(4, 10),
    helmetCount: 2,
    delivery: false,
    deliveryAddress: '',
  };

  it('accepts a complete booking', () => {
    expect(validateBooking(valid, NOW)).toEqual({});
  });

  it('requires a rental duration', () => {
    expect(validateBooking({ ...valid, period: null }, NOW).period).toMatch(/hourly, daily or monthly/);
  });

  it('requires dates', () => {
    const errors = validateBooking({ ...valid, pickupAt: null, returnAt: null }, NOW);
    expect(errors.pickup).toBeDefined();
    expect(errors.return).toBeDefined();
  });

  it('rejects invalid dates', () => {
    expect(validateBooking({ ...valid, pickupAt: new Date('nope') }, NOW).pickup).toMatch(/not valid/);
  });

  it('rejects pickup in the past or too soon', () => {
    expect(validateBooking({ ...valid, pickupAt: at(1, 8) }, NOW).pickup).toMatch(/at least 1 hour/);
    expect(validateBooking({ ...valid, pickupAt: at(1, 9, 30) }, NOW).pickup).toMatch(/at least 1 hour/);
  });

  it('rejects pickup too far ahead', () => {
    expect(validateBooking({ ...valid, pickupAt: new Date(2027, 2, 1, 10), returnAt: new Date(2027, 2, 2, 10) }, NOW).pickup).toMatch(/60 days/);
  });

  it('rejects return before (or equal to) pickup', () => {
    expect(validateBooking({ ...valid, returnAt: at(2, 9) }, NOW).return).toBe('Return must be after pickup.');
    expect(validateBooking({ ...valid, returnAt: at(2, 10) }, NOW).return).toBe('Return must be after pickup.');
  });

  it('rejects times outside 7 AM – 10 PM', () => {
    expect(validateBooking({ ...valid, pickupAt: at(2, 6, 30) }, NOW).pickup).toMatch(/7:00 AM and 10:00 PM/);
    expect(validateBooking({ ...valid, returnAt: at(4, 22, 30) }, NOW).return).toMatch(/7:00 AM and 10:00 PM/);
    expect(isWithinOperatingHours(at(2, 22))).toBe(true);
    expect(isWithinOperatingHours(at(2, 7))).toBe(true);
  });

  it('rejects durations that do not fit the chosen period', () => {
    expect(validateBooking({ ...valid, period: 'hour', returnAt: at(3, 10) }, NOW).return).toMatch(/Choose Daily/);
    expect(validateBooking({ ...valid, period: 'day', returnAt: new Date(2027, 0, 5, 10) }, NOW).return).toMatch(/Choose Monthly/);
    expect(validateBooking({ ...valid, period: 'month', returnAt: at(20, 10) }, NOW).return).toMatch(/at least 30 days/);
  });

  it('requires exactly 2 helmets (rider + passenger)', () => {
    expect(validateBooking({ ...valid, helmetCount: 0 }, NOW).helmets).toMatch(/Both are required/);
    expect(validateBooking({ ...valid, helmetCount: 1 }, NOW).helmets).toBeDefined();
    expect(validateBooking({ ...valid, helmetCount: 3 }, NOW).helmets).toBeDefined();
  });

  it('requires an address for delivery', () => {
    expect(validateBooking({ ...valid, delivery: true, deliveryAddress: 'Road 5' }, NOW).address).toBeDefined();
    expect(validateBooking({ ...valid, delivery: true, deliveryAddress: 'House 12, Road 5, Banani' }, NOW).address).toBeUndefined();
  });
});

describe('generateBookingReference', () => {
  it('formats BH-YYMMDD-XXXX with readable characters', () => {
    const values = [0, 0.5, 0.99, 0.25];
    let i = 0;
    const ref = generateBookingReference(at(1, 9), () => values[i++ % values.length]!);
    expect(ref).toMatch(/^BH-261201-[A-HJ-NP-Z2-9]{4}$/);
  });

  it('is unlikely to repeat', () => {
    const refs = new Set(Array.from({ length: 200 }, () => generateBookingReference(NOW)));
    expect(refs.size).toBeGreaterThan(195);
  });
});

describe('cancellation refunds', () => {
  const quote = calculateQuote({
    pricing: { hour: 180, day: 1200, month: 24000 },
    period: 'day',
    pickupAt: at(5, 10),
    returnAt: at(7, 10),
    helmetDailyTotal: 100,
    delivery: true,
    deliveryFee: 150,
    depositRate: 0.5,
    serviceFee: 500,
  });
  // Charges: 2 × 1,200 + 2 × 100 + 150 + 500 = 3,250; deposit 1,200.

  it('refunds everything when cancelled 24 hours or more before pickup', () => {
    expect(refundForCancellation(quote, at(5, 10), at(4, 10))).toEqual({
      full: true,
      chargesRefund: 3250,
      depositRefund: 1200,
      total: 4450,
    });
  });

  it('refunds 50% of the charges (and the full deposit) within 24 hours', () => {
    expect(refundForCancellation(quote, at(5, 10), at(4, 11))).toEqual({
      full: false,
      chargesRefund: 1625,
      depositRefund: 1200,
      total: 2825,
    });
  });
});

/**
 * Money rules decided by the owner (2026-11-30). Shared by the app and the
 * future server so both calculate the same amounts. All amounts are whole taka.
 *
 * - Security deposit: 50% of the rental total, refundable after the return
 *   inspection, paid on top of the rental.
 * - Commission: BairHo keeps 30% of the rental total; the owner receives 70%.
 *   Renters see listed prices unchanged.
 * - Helmets (rider + passenger, always both) are supplied by BairHo.
 *
 * The rates will become admin-configurable; these are the defaults.
 */
export const DEPOSIT_RATE = 0.5;
export const COMMISSION_RATE = 0.3;

const roundTaka = (amount: number) => Math.round(amount);

/** Refundable security deposit for a rental total. */
export function securityDeposit(rentalTotal: number, rate: number = DEPOSIT_RATE): number {
  return roundTaka(rentalTotal * rate);
}

/** BairHo's commission on a rental total. */
export function platformCommission(rentalTotal: number, rate: number = COMMISSION_RATE): number {
  return roundTaka(rentalTotal * rate);
}

/** What the owner receives for a rental total (always total minus commission). */
export function ownerPayout(rentalTotal: number, rate: number = COMMISSION_RATE): number {
  return rentalTotal - platformCommission(rentalTotal, rate);
}

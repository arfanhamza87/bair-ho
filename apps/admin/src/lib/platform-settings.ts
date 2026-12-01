/**
 * Fees decided by the owner on 2026-11-30 (the mobile app uses the same values).
 * They become editable once Settings is connected to the database.
 */
export const PLATFORM_FEES = {
  /** Flat renter service fee per booking, non-refundable except by the cancellation policy. */
  serviceFee: 500,
  /** Doorstep delivery by BairHo staff. */
  deliveryFee: 150,
} as const;

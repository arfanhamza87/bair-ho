/**
 * Entry point to the booking workflow (Milestone 7).
 *
 * Until the booking screens exist, BOOKING_AVAILABLE is false and callers show an
 * "opens soon" message. When M7 lands: set it to true and implement startBooking
 * with router.push({ pathname: '/booking/[bikeId]', params: { bikeId } }).
 */
export const BOOKING_AVAILABLE = false;

/** Returns true if the booking flow was opened. */
export function startBooking(_bikeId: string): boolean {
  return false;
}

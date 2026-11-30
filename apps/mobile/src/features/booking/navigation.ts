import { router } from 'expo-router';

/** Entry point to the booking workflow (Milestone 7). */
export const BOOKING_AVAILABLE = true;

/** Opens the booking form for a bike. Returns true if the flow was opened. */
export function startBooking(bikeId: string): boolean {
  router.push({ pathname: '/booking/[bikeId]', params: { bikeId } });
  return true;
}

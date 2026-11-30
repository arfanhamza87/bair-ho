/**
 * The ONLY module that reads sample booking data. Replace with a Supabase query
 * (the renter's bookings) when bookings are stored on the server.
 */
import { MOCK_BOOKING_SPECS, type SampleBookingSpec } from '@/mock-data/bookings';

export function fetchSampleBookingSpecs(): readonly SampleBookingSpec[] {
  return MOCK_BOOKING_SPECS;
}

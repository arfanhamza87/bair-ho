/**
 * SAMPLE bookings for the renter's "My bookings" preview. Dates are offsets from
 * "now" (in days, at a given hour) so every tab always has something to show.
 */
import type { RentalPeriod } from '@bairho/shared';

import type { HelmetSelection } from '@/types/helmet';

export interface SampleBookingSpec {
  id: string;
  bikeId: string;
  period: RentalPeriod;
  startDay: number;
  startHour: number;
  endDay: number;
  endHour: number;
  delivery: boolean;
  deliveryAddress: string;
  helmets: HelmetSelection[];
  cancelled?: boolean;
}

const SAMPLE_ADDRESS = 'House 12, Road 5, Banani, Dhaka';

export const MOCK_BOOKING_SPECS: readonly SampleBookingSpec[] = [
  { id: 'sample-1', bikeId: 'bk-004', period: 'day', startDay: 3, startHour: 10, endDay: 5, endHour: 10, delivery: true, deliveryAddress: SAMPLE_ADDRESS, helmets: [{ helmetId: 'hm-ff-pro', size: 'M', quantity: 1 }, { helmetId: 'hm-open-city', size: 'S', quantity: 1 }] },
  { id: 'sample-2', bikeId: 'bk-016', period: 'hour', startDay: 1, startHour: 15, endDay: 1, endHour: 19, delivery: false, deliveryAddress: '', helmets: [{ helmetId: 'hm-open-city', size: 'M', quantity: 2 }] },
  { id: 'sample-3', bikeId: 'bk-002', period: 'day', startDay: -1, startHour: 9, endDay: 2, endHour: 9, delivery: false, deliveryAddress: '', helmets: [{ helmetId: 'hm-ff-pro', size: 'L', quantity: 1 }, { helmetId: 'hm-modular', size: 'M', quantity: 1 }] },
  { id: 'sample-4', bikeId: 'bk-006', period: 'day', startDay: -14, startHour: 8, endDay: -11, endHour: 18, delivery: false, deliveryAddress: '', helmets: [{ helmetId: 'hm-modular', size: 'L', quantity: 1 }, { helmetId: 'hm-ff-pro', size: 'M', quantity: 1 }] },
  { id: 'sample-5', bikeId: 'bk-009', period: 'day', startDay: -30, startHour: 10, endDay: -29, endHour: 10, delivery: true, deliveryAddress: SAMPLE_ADDRESS, helmets: [{ helmetId: 'hm-open-classic', size: 'L', quantity: 2 }] },
  { id: 'sample-6', bikeId: 'bk-001', period: 'day', startDay: -6, startHour: 11, endDay: -5, endHour: 11, delivery: false, deliveryAddress: '', helmets: [{ helmetId: 'hm-ff-sport', size: 'M', quantity: 1 }, { helmetId: 'hm-open-city', size: 'M', quantity: 1 }], cancelled: true },
];

/**
 * DEVELOPMENT-ONLY fictional owners. Names are invented for preview; they are not
 * real people or businesses. Never import this outside src/features/bikes/api.ts.
 */
import { COMMISSION_RATE, DEPOSIT_RATE } from '@bairho/shared';

import type { BikeOwner, RentalSettings } from '@/types/bike';

export const MOCK_OWNERS: readonly BikeOwner[] = [
  { id: 'own-01', name: 'Rafiq Ahmed', type: 'individual', isVerified: true, rating: 4.9, completedRentals: 46, memberSince: '2025-03-12', responseTime: 'within an hour' },
  { id: 'own-02', name: 'Banani Ride Hub', type: 'shop', isVerified: true, rating: 4.8, completedRentals: 312, memberSince: '2024-11-02', responseTime: 'within 15 minutes' },
  { id: 'own-03', name: 'Nusrat Jahan', type: 'individual', isVerified: true, rating: 4.7, completedRentals: 21, memberSince: '2025-06-20', responseTime: 'within a few hours' },
  { id: 'own-04', name: 'Tanvir Hasan', type: 'individual', isVerified: false, rating: 4.5, completedRentals: 9, memberSince: '2026-08-05' },
  { id: 'own-05', name: 'Port City Moto Rentals', type: 'shop', isVerified: true, rating: 4.9, completedRentals: 158, memberSince: '2025-01-18', responseTime: 'within 30 minutes' },
  { id: 'own-06', name: 'Sabbir Rahman', type: 'individual', isVerified: true, rating: 4.6, completedRentals: 33, memberSince: '2025-09-09', responseTime: 'within an hour' },
  { id: 'own-07', name: 'Tea Valley Trail Rides', type: 'shop', isVerified: true, rating: 4.8, completedRentals: 64, memberSince: '2025-04-27', responseTime: 'within an hour' },
  { id: 'own-08', name: 'Mehedi Hasan', type: 'individual', isVerified: true, rating: 4.4, completedRentals: 17, memberSince: '2025-12-01', responseTime: 'within a few hours' },
];

/**
 * Platform settings decided by the owner: deposit 50% of the rental, commission 30%
 * (from the owner), renter service fee ৳500 per booking, delivery ৳150. Helmet
 * prices are per helmet model (see mock-data/helmets.ts, SAMPLE). All become
 * admin-configurable later.
 */
export const MOCK_RENTAL_SETTINGS: RentalSettings = {
  helmetsPerBooking: 2,
  depositRate: DEPOSIT_RATE,
  commissionRate: COMMISSION_RATE,
  deliveryFee: 150,
  serviceFee: 500,
};

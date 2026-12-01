/** DEVELOPMENT-ONLY reviews and disputes, attached to completed sample bookings. */
import type { Dispute, Review } from '@/lib/types';

import { MOCK_BOOKINGS } from './bookings';

const completed = MOCK_BOOKINGS.filter((booking) => booking.status === 'completed');

const REVIEW_TEXTS: [number, string][] = [
  [5, 'Bike was spotless and the delivery guy was on time. Will rent again.'],
  [5, 'Smooth ride to Gazipur and back. Helmets were clean too.'],
  [4, 'Good bike, brakes felt a little soft but fine overall.'],
  [5, 'Owner explained everything clearly. Very easy handover.'],
  [3, 'Pickup was 40 minutes late. Bike itself was good.'],
  [5, 'Perfect for a weekend trip to Sylhet tea gardens.'],
  [4, 'Clean bike, fuel was a bit low at pickup.'],
  [2, 'Chain was noisy and the mirror was loose. Owner should service it.'],
  [5, 'Best rental experience in Dhaka so far.'],
  [4, 'Great value for the daily price.'],
  [5, 'Helmet sizes fit well, bike felt brand new.'],
  [1, 'Rude message from the owner. Contact me, this is spam: bit.ly/xyz'],
  [4, 'Everything as described in the listing.'],
  [5, 'Quick deposit refund after return. Thank you BairHo!'],
];

export const MOCK_REVIEWS: Review[] = REVIEW_TEXTS.flatMap(([rating, comment], index) => {
  const booking = completed[index * 2];
  if (!booking) return [];
  return [{
    id: `rev-${String(index + 1).padStart(3, '0')}`,
    bookingId: booking.id,
    rating,
    comment,
    createdAt: new Date(new Date(booking.returnAt).getTime() + 5 * 3600_000).toISOString(),
    status: 'published' as const,
  }];
});

const DISPUTE_SEEDS: Omit<Dispute, 'id' | 'bookingId' | 'createdAt'>[] = [
  { raisedBy: 'owner', reason: 'damage', description: 'Left side panel scratched after the rental. Owner shared before/after photos.', amountClaimed: 2500, status: 'open', resolution: null },
  { raisedBy: 'renter', reason: 'deposit', description: 'Deposit not received 3 days after return.', amountClaimed: null, status: 'investigating', resolution: null },
  { raisedBy: 'owner', reason: 'late_return', description: 'Bike returned 5 hours late without notice.', amountClaimed: 800, status: 'open', resolution: null },
  { raisedBy: 'renter', reason: 'payment', description: 'Charged twice for the service fee on bKash.', amountClaimed: 500, status: 'resolved', resolution: 'Duplicate bKash charge confirmed and refunded on 22 Nov.' },
  { raisedBy: 'renter', reason: 'other', description: 'Bike broke down on the highway; renter paid for a mechanic.', amountClaimed: 1200, status: 'resolved', resolution: 'Mechanic cost refunded to the renter; owner asked to service the bike.' },
];

export const MOCK_DISPUTES: Dispute[] = DISPUTE_SEEDS.flatMap((seed, index) => {
  const booking = completed[index * 3 + 1];
  if (!booking) return [];
  return [{
    ...seed,
    id: `dsp-${String(index + 1).padStart(3, '0')}`,
    bookingId: booking.id,
    createdAt: new Date(new Date(booking.returnAt).getTime() + 10 * 3600_000).toISOString(),
  }];
});

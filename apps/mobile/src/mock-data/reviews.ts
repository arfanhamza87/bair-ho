/**
 * DEVELOPMENT-ONLY fictional reviews for preview. Never import this outside
 * src/features/bikes/api.ts.
 */
import type { BikeReview } from '@/types/bike';

export const MOCK_REVIEWS: readonly BikeReview[] = [
  { id: 'rv-01', bikeId: 'bk-001', author: 'Imran K.', rating: 5, date: '2026-11-24', text: 'Bike was spotless and delivered on time to Gulshan. The R15 handles beautifully on the highway.' },
  { id: 'rv-02', bikeId: 'bk-001', author: 'Farhana S.', rating: 5, date: '2026-11-10', text: 'Smooth booking, both helmets were clean and fit well. Will rent again for my Cox’s Bazar trip.' },
  { id: 'rv-03', bikeId: 'bk-001', author: 'Ashraful I.', rating: 4, date: '2026-10-28', text: 'Great bike. Pickup took a little longer than expected, but the shop kept me updated.' },
  { id: 'rv-04', bikeId: 'bk-002', author: 'Jubayer H.', rating: 5, date: '2026-11-19', text: 'Perfect for daily office commute. Very fuel efficient and the owner was friendly.' },
  { id: 'rv-05', bikeId: 'bk-002', author: 'Sadia R.', rating: 5, date: '2026-11-02', text: 'Rafiq bhai explained everything at handover. Bike in excellent condition.' },
  { id: 'rv-06', bikeId: 'bk-002', author: 'Nayeem A.', rating: 4, date: '2026-10-15', text: 'Good value for a monthly rental. Rear tyre could be replaced soon.' },
  { id: 'rv-07', bikeId: 'bk-004', author: 'Rakib M.', rating: 5, date: '2026-11-26', text: 'The Hornet 2.0 is a joy in traffic. Shop staff checked my licence and papers quickly.' },
  { id: 'rv-08', bikeId: 'bk-004', author: 'Tasnim F.', rating: 4, date: '2026-11-08', text: 'Comfortable and powerful. Would love a phone mount next time.' },
  { id: 'rv-09', bikeId: 'bk-006', author: 'Shuvo D.', rating: 5, date: '2026-11-27', text: 'Took the V-Strom to Bandarban. Handled the hill roads with no trouble at all.' },
  { id: 'rv-10', bikeId: 'bk-006', author: 'Mahin C.', rating: 5, date: '2026-11-21', text: 'Best adventure bike rental in Chattogram. Clear deposit terms and fast return check.' },
  { id: 'rv-11', bikeId: 'bk-007', author: 'Arif B.', rating: 5, date: '2026-11-17', text: 'MT-15 looked brand new. Doorstep delivery to Bashundhara was right on time.' },
  { id: 'rv-12', bikeId: 'bk-007', author: 'Lamia T.', rating: 4, date: '2026-10-30', text: 'Fun to ride. Seat is a bit firm for long rides.' },
  { id: 'rv-13', bikeId: 'bk-011', author: 'Rezaul K.', rating: 5, date: '2026-11-23', text: 'Explored the tea gardens around Sreemangal. The NX200 is comfortable and easy to ride.' },
  { id: 'rv-14', bikeId: 'bk-009', author: 'Opu S.', rating: 4, date: '2026-11-05', text: 'Reliable commuter. Owner was flexible with the return time.' },
  { id: 'rv-15', bikeId: 'bk-013', author: 'Hasib N.', rating: 5, date: '2026-11-12', text: 'Clean bike and honest owner. Deposit was refunded the same day.' },
];

/**
 * SAMPLE owner-dashboard data: three bikes "owned" by the signed-in owner and
 * booking requests for them. Times are offsets from now so every state shows.
 * Renter names are fictional.
 */
import type { RentalPeriod } from '@bairho/shared';

export interface SampleGarageBike {
  /** Id of a sample listing in mock-data/bikes.ts. */
  bikeId: string;
  /** Days from today the owner has blocked. */
  blockedDayOffsets: number[];
}

export const MOCK_GARAGE_BIKES: readonly SampleGarageBike[] = [
  { bikeId: 'bk-007', blockedDayOffsets: [7, 8] },
  { bikeId: 'bk-003', blockedDayOffsets: [] },
  { bikeId: 'bk-012', blockedDayOffsets: [12] },
];

export interface SampleRequestSpec {
  id: string;
  bikeId: string;
  renterName: string;
  renterVerified: boolean;
  /** Hours before now the request was made. */
  requestedHoursAgo: number;
  period: RentalPeriod;
  startDay: number;
  startHour: number;
  endDay: number;
  endHour: number;
  delivery: boolean;
  decision: 'accepted' | 'rejected' | null;
  rejectReason?: string;
  /** Renter cancelled this many hours before pickup. */
  cancelledHoursBeforePickup?: number;
}

export const MOCK_GARAGE_REQUESTS: readonly SampleRequestSpec[] = [
  // Pending (12 h to answer)
  { id: 'rq-01', bikeId: 'bk-007', renterName: 'Tanvir Hasan', renterVerified: true, requestedHoursAgo: 2, period: 'day', startDay: 2, startHour: 10, endDay: 4, endHour: 10, delivery: true, decision: null },
  { id: 'rq-02', bikeId: 'bk-003', renterName: 'Nusrat Jahan', renterVerified: true, requestedHoursAgo: 0.5, period: 'hour', startDay: 1, startHour: 14, endDay: 1, endHour: 19, delivery: false, decision: null },
  { id: 'rq-03', bikeId: 'bk-012', renterName: 'Arif Chowdhury', renterVerified: false, requestedHoursAgo: 6, period: 'day', startDay: 5, startHour: 9, endDay: 6, endHour: 9, delivery: false, decision: null },
  // Expired (not answered in time)
  { id: 'rq-04', bikeId: 'bk-007', renterName: 'Sadia Rahman', renterVerified: true, requestedHoursAgo: 20, period: 'day', startDay: 3, startHour: 11, endDay: 4, endHour: 11, delivery: false, decision: null },
  // Accepted, upcoming
  { id: 'rq-05', bikeId: 'bk-003', renterName: 'Mehedi Hasan', renterVerified: true, requestedHoursAgo: 30, period: 'day', startDay: 6, startHour: 10, endDay: 9, endHour: 10, delivery: true, decision: 'accepted' },
  { id: 'rq-06', bikeId: 'bk-012', renterName: 'Farhan Kabir', renterVerified: true, requestedHoursAgo: 50, period: 'month', startDay: 14, startHour: 10, endDay: 44, endHour: 10, delivery: false, decision: 'accepted' },
  // Active
  { id: 'rq-07', bikeId: 'bk-007', renterName: 'Rakib Islam', renterVerified: true, requestedHoursAgo: 60, period: 'day', startDay: -1, startHour: 10, endDay: 1, endHour: 10, delivery: true, decision: 'accepted' },
  // Rejected
  { id: 'rq-08', bikeId: 'bk-003', renterName: 'Imran Hossain', renterVerified: false, requestedHoursAgo: 40, period: 'day', startDay: 4, startHour: 9, endDay: 5, endHour: 9, delivery: false, decision: 'rejected', rejectReason: 'I need the bike myself that day' },
  // Completed (past six weeks)
  { id: 'rq-09', bikeId: 'bk-007', renterName: 'Shakil Ahmed', renterVerified: true, requestedHoursAgo: 120, period: 'day', startDay: -3, startHour: 10, endDay: -2, endHour: 10, delivery: false, decision: 'accepted' },
  { id: 'rq-10', bikeId: 'bk-003', renterName: 'Jannatul Ferdous', renterVerified: true, requestedHoursAgo: 200, period: 'day', startDay: -6, startHour: 9, endDay: -4, endHour: 9, delivery: true, decision: 'accepted' },
  { id: 'rq-11', bikeId: 'bk-012', renterName: 'Tahmid Alam', renterVerified: true, requestedHoursAgo: 260, period: 'hour', startDay: -9, startHour: 12, endDay: -9, endHour: 18, delivery: false, decision: 'accepted' },
  { id: 'rq-12', bikeId: 'bk-007', renterName: 'Ayesha Siddiqua', renterVerified: true, requestedHoursAgo: 350, period: 'day', startDay: -13, startHour: 10, endDay: -10, endHour: 10, delivery: true, decision: 'accepted' },
  { id: 'rq-13', bikeId: 'bk-003', renterName: 'Rafiqul Islam', renterVerified: true, requestedHoursAgo: 430, period: 'day', startDay: -17, startHour: 8, endDay: -16, endHour: 8, delivery: false, decision: 'accepted' },
  { id: 'rq-14', bikeId: 'bk-012', renterName: 'Sumaiya Akter', renterVerified: true, requestedHoursAgo: 500, period: 'day', startDay: -20, startHour: 10, endDay: -18, endHour: 10, delivery: false, decision: 'accepted' },
  { id: 'rq-15', bikeId: 'bk-007', renterName: 'Nayeem Hasan', renterVerified: true, requestedHoursAgo: 670, period: 'day', startDay: -27, startHour: 9, endDay: -23, endHour: 9, delivery: true, decision: 'accepted' },
  { id: 'rq-16', bikeId: 'bk-003', renterName: 'Mahmudul Hasan', renterVerified: true, requestedHoursAgo: 810, period: 'day', startDay: -33, startHour: 10, endDay: -32, endHour: 10, delivery: false, decision: 'accepted' },
  { id: 'rq-17', bikeId: 'bk-007', renterName: 'Tasnim Ara', renterVerified: true, requestedHoursAgo: 930, period: 'day', startDay: -38, startHour: 11, endDay: -36, endHour: 11, delivery: false, decision: 'accepted' },
  // Cancelled by the renter: one late (owner gets 70% of the kept rental), one early (full refund)
  { id: 'rq-18', bikeId: 'bk-003', renterName: 'Ridwan Karim', renterVerified: true, requestedHoursAgo: 400, period: 'day', startDay: -15, startHour: 10, endDay: -13, endHour: 10, delivery: false, decision: 'accepted', cancelledHoursBeforePickup: 10 },
  { id: 'rq-19', bikeId: 'bk-012', renterName: 'Lamia Haque', renterVerified: true, requestedHoursAgo: 640, period: 'day', startDay: -24, startHour: 10, endDay: -23, endHour: 10, delivery: false, decision: 'accepted', cancelledHoursBeforePickup: 72 },
];

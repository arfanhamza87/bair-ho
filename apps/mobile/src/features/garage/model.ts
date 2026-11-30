/**
 * Owner dashboard ("My Garage") data model. Frontend preview: sample bikes and
 * requests (mock-data/garage.ts) plus the owner's own pending listings; owner
 * actions are saved on the device only.
 */
import {
  calculateQuote,
  earningsSummary,
  isLateCancellation,
  ownerShare,
  periodsOverlap,
  requestStatus,
  weeklyPayouts,
  type EarningEntry,
  type OwnerDecision,
  type Payout,
  type Quote,
  type RentalPeriod,
  type RequestStatus,
} from '@bairho/shared';

import type { SampleGarageBike, SampleRequestSpec } from '@/mock-data/garage';
import type { Bike, BikeCondition, BikePricing, RentalSettings } from '@/types/bike';

export type GarageBikeStatus = 'live' | 'paused' | 'pending';

/** Fields the owner can change on a live bike. */
export interface BikeEdits {
  pricing?: BikePricing;
  paused?: boolean;
  blockedDates?: string[];
  availableDays?: number[];
  description?: string;
  features?: string[];
  condition?: BikeCondition;
  doorstepDelivery?: boolean;
}

export interface GarageBike {
  id: string;
  /** Sample live bike, or the owner's own listing waiting for approval. */
  source: 'sample' | 'listing';
  title: string;
  imageUrl?: string;
  areaLabel: string;
  pricing: BikePricing;
  status: GarageBikeStatus;
  /** Local dates "YYYY-MM-DD" the owner blocked. */
  blockedDates: string[];
  /** 0 = Sunday … 6 = Saturday. */
  availableDays: number[];
  description: string;
  features: string[];
  condition: BikeCondition;
  doorstepDelivery: boolean;
}

export interface OwnerRequest {
  id: string;
  bikeId: string;
  renterName: string;
  renterVerified: boolean;
  requestedAt: Date;
  pickupAt: Date;
  returnAt: Date;
  period: RentalPeriod;
  delivery: boolean;
  quote: Quote;
  decision: OwnerDecision | null;
  decidedAt: Date | null;
  rejectReason: string | null;
  cancelledAt: Date | null;
}

export interface SavedDecision {
  decision: OwnerDecision;
  at: string;
  reason?: string;
}

export type RequestTab = 'pending' | 'accepted' | 'rejected' | 'active' | 'completed';

export const REQUEST_TABS: { id: RequestTab; label: string }[] = [
  { id: 'pending', label: 'Pending' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'rejected', label: 'Rejected' },
  { id: 'active', label: 'Active' },
  { id: 'completed', label: 'Completed' },
];

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

export function statusOf(request: OwnerRequest, now: Date): RequestStatus {
  return requestStatus(request, now);
}

/** Expired and renter-cancelled requests are listed under Rejected. */
export function tabOf(status: RequestStatus): RequestTab {
  if (status === 'expired' || status === 'cancelled') return 'rejected';
  return status;
}

export function requestsForTab(requests: readonly OwnerRequest[], tab: RequestTab, now: Date): OwnerRequest[] {
  const list = requests.filter((request) => tabOf(statusOf(request, now)) === tab);
  const soonestFirst = tab === 'pending' || tab === 'accepted' || tab === 'active';
  return list.sort((a, b) => (soonestFirst ? 1 : -1) * (a.pickupAt.getTime() - b.pickupAt.getTime()));
}

/** "2026-12-03" for a local date. */
export function dayKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Local days a booking touches (the return day counts unless it ends at midnight). */
export function daysOf(pickupAt: Date, returnAt: Date): string[] {
  const days: string[] = [];
  const last = new Date(returnAt.getTime() - 1);
  for (let day = new Date(pickupAt.getFullYear(), pickupAt.getMonth(), pickupAt.getDate()); day <= last; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
    days.push(dayKey(day));
  }
  return days;
}

/** Days taken by accepted or active bookings for a bike. */
export function bookedDays(requests: readonly OwnerRequest[], bikeId: string, now: Date): Set<string> {
  const days = new Set<string>();
  for (const request of requests) {
    if (request.bikeId !== bikeId) continue;
    const status = statusOf(request, now);
    if (status === 'accepted' || status === 'active') daysOf(request.pickupAt, request.returnAt).forEach((day) => days.add(day));
  }
  return days;
}

/** Why a pending request can't be accepted (overlap or blocked day), or null. */
export function acceptBlocker(request: OwnerRequest, requests: readonly OwnerRequest[], bike: GarageBike | undefined, now: Date): string | null {
  const clash = requests.find(
    (other) =>
      other.id !== request.id &&
      other.bikeId === request.bikeId &&
      ['accepted', 'active'].includes(statusOf(other, now)) &&
      periodsOverlap(other, request),
  );
  if (clash) return `Overlaps a booking you accepted for ${clash.renterName}.`;
  if (bike && daysOf(request.pickupAt, request.returnAt).some((day) => bike.blockedDates.includes(day))) {
    return 'You blocked one of these days in the availability calendar.';
  }
  return null;
}

/** Owner's earnings entries: completed rentals and late cancellations (early ones are fully refunded). */
export type OwnerEarning = EarningEntry & { request: OwnerRequest; earnedAt: Date };

export function earningEntries(requests: readonly OwnerRequest[], now: Date): OwnerEarning[] {
  return requests.flatMap((request): OwnerEarning[] => {
    const status = statusOf(request, now);
    if (status === 'completed') return [{ rentalCharge: request.quote.rentalCharge, outcome: 'completed' as const, request, earnedAt: request.returnAt }];
    if (status === 'cancelled' && request.decision === 'accepted' && request.cancelledAt && isLateCancellation(request.pickupAt, request.cancelledAt)) {
      return [{ rentalCharge: request.quote.rentalCharge, outcome: 'late_cancel' as const, request, earnedAt: request.cancelledAt }];
    }
    return [];
  });
}

export interface GarageOverview {
  bikes: number;
  activeRentals: number;
  pendingRequests: number;
  completedRentals: number;
  gross: number;
  net: number;
}

export function overview(bikes: readonly GarageBike[], requests: readonly OwnerRequest[], now: Date, commissionRate: number): GarageOverview {
  const count = (status: RequestStatus) => requests.filter((request) => statusOf(request, now) === status).length;
  const summary = earningsSummary(earningEntries(requests, now), commissionRate);
  return {
    bikes: bikes.length,
    activeRentals: count('active'),
    pendingRequests: count('pending'),
    completedRentals: count('completed'),
    gross: summary.gross,
    net: summary.net,
  };
}

export function payouts(requests: readonly OwnerRequest[], now: Date, commissionRate: number): Payout[] {
  return weeklyPayouts(
    earningEntries(requests, now).map((entry) => ({ earnedAt: entry.earnedAt, amount: ownerShare(entry, commissionRate) })),
    now,
  );
}

// ---------------------------------------------------------------------------
// Building sample data
// ---------------------------------------------------------------------------

export function buildSampleBike(spec: SampleGarageBike, bike: Bike, now: Date): GarageBike {
  return {
    id: bike.id,
    source: 'sample',
    title: `${bike.model.brand} ${bike.model.name}`,
    imageUrl: bike.imageUrl,
    areaLabel: `${bike.area.name}, ${bike.area.city}`,
    pricing: bike.pricing,
    status: 'live',
    blockedDates: spec.blockedDayOffsets.map((offset) => dayKey(new Date(now.getTime() + offset * DAY_MS))),
    availableDays: [0, 1, 2, 3, 4, 5, 6],
    description: bike.description,
    features: bike.features,
    condition: bike.condition,
    doorstepDelivery: bike.doorstepDelivery,
  };
}

export function applyEdits(bike: GarageBike, edits: BikeEdits | undefined): GarageBike {
  if (!edits || bike.source !== 'sample') return bike;
  const { paused, ...rest } = edits;
  return { ...bike, ...rest, status: paused ? 'paused' : 'live' };
}

function at(now: Date, dayOffset: number, hour: number): Date {
  const date = new Date(now.getTime() + dayOffset * DAY_MS);
  date.setHours(hour, 0, 0, 0);
  return date;
}

export function buildSampleRequests(
  specs: readonly SampleRequestSpec[],
  bikes: readonly Bike[],
  settings: RentalSettings,
  now: Date,
): OwnerRequest[] {
  return specs.flatMap((spec) => {
    const bike = bikes.find((item) => item.id === spec.bikeId);
    if (!bike) return [];
    const pickupAt = at(now, spec.startDay, spec.startHour);
    const returnAt = at(now, spec.endDay, spec.endHour);
    const requestedAt = new Date(now.getTime() - spec.requestedHoursAgo * HOUR_MS);
    const quote = calculateQuote({
      pricing: bike.pricing,
      period: spec.period,
      pickupAt,
      returnAt,
      helmetDailyTotal: 100,
      delivery: spec.delivery,
      deliveryFee: settings.deliveryFee,
      depositRate: settings.depositRate,
      serviceFee: settings.serviceFee,
    });
    const decidedAt = spec.decision ? new Date(requestedAt.getTime() + HOUR_MS) : null;
    return [
      {
        id: spec.id,
        bikeId: spec.bikeId,
        renterName: spec.renterName,
        renterVerified: spec.renterVerified,
        requestedAt,
        pickupAt,
        returnAt,
        period: spec.period,
        delivery: spec.delivery,
        quote,
        decision: spec.decision,
        decidedAt,
        rejectReason: spec.rejectReason ?? null,
        cancelledAt:
          spec.cancelledHoursBeforePickup !== undefined ? new Date(pickupAt.getTime() - spec.cancelledHoursBeforePickup * HOUR_MS) : null,
      },
    ];
  });
}

/** Applies the owner's saved Accept / Reject decisions. */
export function applyDecisions(requests: readonly OwnerRequest[], decisions: Record<string, SavedDecision>): OwnerRequest[] {
  return requests.map((request) => {
    const saved = decisions[request.id];
    if (!saved || request.decision) return request;
    return { ...request, decision: saved.decision, decidedAt: new Date(saved.at), rejectReason: saved.reason ?? null };
  });
}

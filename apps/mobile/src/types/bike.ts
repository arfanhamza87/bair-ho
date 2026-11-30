/**
 * UI-level bike types used by components and the bikes data layer.
 * The database schema arrives later; these will then map to generated DB types.
 */

export type BikeCategoryId = 'sport' | 'naked' | 'adventure';

export type BikeAvailability = 'available' | 'booked' | 'maintenance';

export type Transmission = 'manual' | 'automatic';

export type PriceUnit = 'hour' | 'day' | 'week' | 'month';

export interface BikeCategory {
  id: BikeCategoryId;
  label: string;
  tagline: string;
}

/**
 * Published specifications. Every field is optional: a missing value means no
 * reliable figure was found (shown as "—"), never a guess.
 */
export interface BikeSpecs {
  /** As published, with unit and rpm, e.g. "18.4 PS @ 10,000 rpm". */
  power?: string;
  torque?: string;
  weightKg?: number;
  fuelTankL?: number;
  abs?: 'single' | 'dual';
  /** Where the figures came from. */
  source: { label: string; url: string };
}

/** A freely licensed photo with the attribution its licence requires. */
export interface BikePhoto {
  url: string;
  author: string;
  license: string;
  licenseUrl: string;
  /** Page where the photo and licence can be verified. */
  sourceUrl: string;
  /** Honest note when the photo is not exactly this model. */
  note?: string;
}

export interface BikeModel {
  id: string;
  brand: string;
  /** Model name without brand, e.g. "R15 V4". */
  name: string;
  category: BikeCategoryId;
  engineCc: number;
  specs?: BikeSpecs;
  /** Gallery, first photo is the cover. Empty = branded placeholder. */
  photos: BikePhoto[];
}

export interface BikeOwner {
  id: string;
  name: string;
  type: 'individual' | 'shop';
  isVerified: boolean;
  rating: number;
  completedRentals: number;
  /** ISO date the owner joined. */
  memberSince: string;
  /** Typical reply time, e.g. "within an hour". */
  responseTime?: string;
  avatarUrl?: string;
}

export interface BikeReview {
  id: string;
  bikeId: string;
  author: string;
  rating: number;
  /** ISO date. */
  date: string;
  text: string;
}

export type BikeCondition = 'excellent' | 'good' | 'fair';

/** Platform-wide rental settings (admin-configurable later). */
export interface RentalSettings {
  /** Helmets included in every booking (rider + passenger). */
  helmetsPerBooking: number;
  /** Charge per helmet per rental day, in taka. */
  helmetFeePerDay: number;
  /** Refundable security deposit as a share of the rental total (0.5 = 50%). */
  depositRate: number;
  /** BairHo commission as a share of the rental total (0.3 = 30%). */
  commissionRate: number;
  /** Flat doorstep delivery charge in taka. */
  deliveryFee: number;
  /** Flat renter service fee per booking, in taka (non-refundable). */
  serviceFee: number;
}

export interface ServiceArea {
  id: string;
  /** Neighbourhood, e.g. "Gulshan". */
  name: string;
  city: string;
}

export interface BikePricing {
  /** Whole taka. */
  hour: number;
  day: number;
  month: number;
}

/** A rentable bike as shown in the app (listing joined with its model and area). */
export interface Bike {
  id: string;
  model: BikeModel;
  area: ServiceArea;
  year: number;
  transmission: Transmission;
  pricing: BikePricing;
  rating: number;
  reviewCount: number;
  /** Remote photo URL. When missing, cards show a branded placeholder. */
  imageUrl?: string;
  availability: BikeAvailability;
  /** Bike papers checked by BairHo. */
  isVerified: boolean;
  owner: BikeOwner;
  doorstepDelivery: boolean;
  isFeatured: boolean;
  /** ISO date the bike was listed. */
  listedAt: string;
  condition: BikeCondition;
  /** Odometer reading in km, if the owner provided it. */
  odometerKm?: number;
  description: string;
  features: string[];
}

export function bikeName(bike: Pick<Bike, 'model'>): string {
  return `${bike.model.brand} ${bike.model.name}`;
}

export function areaLabel(area: ServiceArea): string {
  return `${area.name}, ${area.city}`;
}

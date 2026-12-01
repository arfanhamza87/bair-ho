/**
 * Admin data shapes. They mirror the planned database tables (see docs/ARCHITECTURE.md)
 * so the sample data can later be swapped for real Supabase queries.
 */
import type { ListingCondition, PaperSlot, PeriodPricing, Quote, RentalPeriod } from '@bairho/shared';

export type UserRole = 'renter' | 'owner';
export type AccountStatus = 'active' | 'suspended';
export type VerificationStatus = 'verified' | 'pending' | 'unverified' | 'rejected';

export interface AdminUser {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  role: UserRole;
  /** Owners only: a private person or a rental shop. */
  ownerType?: 'individual' | 'shop';
  accountStatus: AccountStatus;
  verification: VerificationStatus;
  city: string;
  joinedAt: string;
  lastActiveAt: string;
}

export interface Category {
  id: string;
  label: string;
  description: string;
}

export interface Brand {
  id: string;
  name: string;
  country: string;
}

export interface BikeModel {
  id: string;
  brandId: string;
  name: string;
  categoryId: string;
  engineCc: number;
}

export type ListingStatus = 'pending' | 'approved' | 'rejected';

export interface Listing {
  id: string;
  modelId: string;
  ownerId: string;
  area: string;
  city: string;
  year: number;
  registrationNumber: string;
  color: string;
  mileageKm: number;
  condition: ListingCondition;
  pricing: PeriodPricing;
  description: string;
  /** Bike photos uploaded (6 required, up to 10). */
  photoCount: number;
  papers: Record<PaperSlot, boolean>;
  submittedAt: string;
  reviewedAt: string | null;
  status: ListingStatus;
  rejectionReason: string | null;
}

export type HelmetType = 'full_face' | 'modular' | 'open_face';
export const HELMET_SIZES = ['S', 'M', 'L', 'XL'] as const;
export type HelmetSize = (typeof HELMET_SIZES)[number];

export interface Helmet {
  id: string;
  name: string;
  type: HelmetType;
  pricePerDay: number;
  /** Helmets BairHo owns per size (including ones out on rentals right now). */
  stock: Record<HelmetSize, number>;
  active: boolean;
}

export type BookingStatus = 'pending' | 'accepted' | 'active' | 'completed' | 'cancelled' | 'rejected' | 'expired';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Card';

export interface Booking {
  id: string;
  reference: string;
  listingId: string;
  renterId: string;
  ownerId: string;
  period: RentalPeriod;
  createdAt: string;
  pickupAt: string;
  returnAt: string;
  cancelledAt: string | null;
  status: BookingStatus;
  delivery: boolean;
  helmetIds: [string, string];
  quote: Quote;
  paymentMethod: PaymentMethod;
}

export type ReviewStatus = 'published' | 'hidden';

export interface Review {
  id: string;
  bookingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  status: ReviewStatus;
}

export type DisputeStatus = 'open' | 'investigating' | 'resolved';
export type DisputeReason = 'damage' | 'late_return' | 'deposit' | 'payment' | 'other';

export interface Dispute {
  id: string;
  bookingId: string;
  raisedBy: 'renter' | 'owner';
  reason: DisputeReason;
  description: string;
  amountClaimed: number | null;
  createdAt: string;
  status: DisputeStatus;
  resolution: string | null;
}

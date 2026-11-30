/**
 * DEVELOPMENT-ONLY sample listings. Shaped like the future `bikes` table:
 * they reference models and areas by id. Prices are whole taka and reflect the
 * Bangladesh market. Photos are intentionally omitted (branded placeholder shown).
 * Never import this outside src/features/bikes/api.ts.
 */
import type { BikeAvailability, BikePricing, Transmission } from '@/types/bike';

export interface MockListing {
  id: string;
  modelId: string;
  areaId: string;
  year: number;
  transmission: Transmission;
  pricing: BikePricing;
  rating: number;
  reviewCount: number;
  availability: BikeAvailability;
  isVerified: boolean;
  ownerType: 'individual' | 'shop';
  doorstepDelivery: boolean;
  isFeatured: boolean;
  listedAt: string;
}

export const MOCK_LISTINGS: readonly MockListing[] = [
  { id: 'bk-001', modelId: 'yamaha-r15-v4', areaId: 'dhaka-banani', year: 2024, transmission: 'manual', pricing: { hour: 350, day: 2200, month: 45000 }, rating: 4.9, reviewCount: 41, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: true, listedAt: '2026-11-27' },
  { id: 'bk-002', modelId: 'yamaha-fzs-v3', areaId: 'dhaka-mirpur', year: 2023, transmission: 'manual', pricing: { hour: 180, day: 1200, month: 24000 }, rating: 4.8, reviewCount: 126, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: true, isFeatured: true, listedAt: '2026-10-02' },
  { id: 'bk-003', modelId: 'suzuki-gixxer-sf', areaId: 'dhaka-gulshan', year: 2023, transmission: 'manual', pricing: { hour: 230, day: 1500, month: 30000 }, rating: 4.7, reviewCount: 64, availability: 'booked', isVerified: true, ownerType: 'individual', doorstepDelivery: false, isFeatured: false, listedAt: '2026-11-12' },
  { id: 'bk-004', modelId: 'honda-hornet-2', areaId: 'dhaka-dhanmondi', year: 2024, transmission: 'manual', pricing: { hour: 250, day: 1600, month: 32000 }, rating: 4.8, reviewCount: 57, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: true, listedAt: '2026-11-20' },
  { id: 'bk-005', modelId: 'bajaj-pulsar-n160', areaId: 'dhaka-uttara', year: 2023, transmission: 'manual', pricing: { hour: 170, day: 1100, month: 22000 }, rating: 4.5, reviewCount: 52, availability: 'available', isVerified: false, ownerType: 'individual', doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-25' },
  { id: 'bk-006', modelId: 'suzuki-v-strom-sx', areaId: 'ctg-agrabad', year: 2024, transmission: 'manual', pricing: { hour: 450, day: 3200, month: 60000 }, rating: 5.0, reviewCount: 12, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: false, isFeatured: true, listedAt: '2026-11-28' },
  { id: 'bk-007', modelId: 'yamaha-mt-15', areaId: 'dhaka-bashundhara', year: 2024, transmission: 'manual', pricing: { hour: 300, day: 1900, month: 38000 }, rating: 4.7, reviewCount: 33, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-18' },
  { id: 'bk-008', modelId: 'suzuki-gsx-r150', areaId: 'dhaka-gulshan', year: 2023, transmission: 'manual', pricing: { hour: 320, day: 2000, month: 40000 }, rating: 4.6, reviewCount: 28, availability: 'maintenance', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: false, listedAt: '2026-09-15' },
  { id: 'bk-009', modelId: 'honda-x-blade', areaId: 'dhaka-mohammadpur', year: 2022, transmission: 'manual', pricing: { hour: 160, day: 1000, month: 20000 }, rating: 4.4, reviewCount: 97, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: true, isFeatured: false, listedAt: '2026-08-30' },
  { id: 'bk-010', modelId: 'bajaj-pulsar-n250', areaId: 'dhaka-uttara', year: 2024, transmission: 'manual', pricing: { hour: 300, day: 1900, month: 37000 }, rating: 4.6, reviewCount: 22, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-29' },
  { id: 'bk-011', modelId: 'honda-nx200', areaId: 'sylhet-zindabazar', year: 2024, transmission: 'manual', pricing: { hour: 280, day: 1800, month: 36000 }, rating: 4.8, reviewCount: 19, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: false, isFeatured: true, listedAt: '2026-11-22' },
  { id: 'bk-012', modelId: 'lifan-kpt-150', areaId: 'ctg-gec', year: 2023, transmission: 'manual', pricing: { hour: 200, day: 1300, month: 26000 }, rating: 4.3, reviewCount: 31, availability: 'available', isVerified: false, ownerType: 'individual', doorstepDelivery: true, isFeatured: false, listedAt: '2026-10-21' },
  { id: 'bk-013', modelId: 'suzuki-gixxer', areaId: 'dhaka-mirpur', year: 2022, transmission: 'manual', pricing: { hour: 190, day: 1250, month: 25000 }, rating: 4.5, reviewCount: 88, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: true, isFeatured: false, listedAt: '2026-07-11' },
  { id: 'bk-014', modelId: 'yamaha-r15-v3', areaId: 'dhaka-dhanmondi', year: 2022, transmission: 'manual', pricing: { hour: 280, day: 1800, month: 35000 }, rating: 4.6, reviewCount: 74, availability: 'booked', isVerified: true, ownerType: 'individual', doorstepDelivery: false, isFeatured: false, listedAt: '2026-09-03' },
  { id: 'bk-015', modelId: 'gpx-demon-gr165r', areaId: 'dhaka-banani', year: 2023, transmission: 'manual', pricing: { hour: 260, day: 1700, month: 33000 }, rating: 4.4, reviewCount: 26, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-15' },
  { id: 'bk-016', modelId: 'yamaha-fzs-v4', areaId: 'dhaka-gulshan', year: 2025, transmission: 'manual', pricing: { hour: 200, day: 1350, month: 27000 }, rating: 4.9, reviewCount: 15, availability: 'available', isVerified: true, ownerType: 'shop', doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-26' },
  { id: 'bk-017', modelId: 'yamaha-fzs-v2', areaId: 'dhaka-mohammadpur', year: 2021, transmission: 'manual', pricing: { hour: 150, day: 950, month: 19000 }, rating: 4.3, reviewCount: 112, availability: 'available', isVerified: true, ownerType: 'individual', doorstepDelivery: false, isFeatured: false, listedAt: '2026-06-19' },
];

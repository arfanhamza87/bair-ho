/**
 * DEVELOPMENT-ONLY sample listings. Shaped like the future `bikes` table:
 * they reference models, areas and owners by id. Prices and deposits are whole
 * taka and reflect the Bangladesh market (deposit amounts are SAMPLE figures; the
 * owner has not decided deposit policy). Descriptions and features are written
 * as an owner would.
 * Never import this outside src/features/bikes/api.ts.
 */
import type { BikeAvailability, BikeCondition, BikePricing, Transmission } from '@/types/bike';

export interface MockListing {
  id: string;
  modelId: string;
  areaId: string;
  ownerId: string;
  year: number;
  transmission: Transmission;
  pricing: BikePricing;
  rating: number;
  reviewCount: number;
  availability: BikeAvailability;
  isVerified: boolean;
  doorstepDelivery: boolean;
  isFeatured: boolean;
  listedAt: string;
  condition: BikeCondition;
  odometerKm?: number;
  deposit: number;
  description: string;
  features: string[];
}

export const MOCK_LISTINGS: readonly MockListing[] = [
  {
    id: 'bk-001', modelId: 'yamaha-r15-v4', areaId: 'dhaka-banani', ownerId: 'own-02', year: 2024, transmission: 'manual',
    pricing: { hour: 350, day: 2200, month: 45000 }, rating: 4.9, reviewCount: 41, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: true, listedAt: '2026-11-27',
    condition: 'excellent', odometerKm: 6200, deposit: 15000,
    description: 'Showroom-condition R15 V4, serviced every 2,000 km at an authorised centre. Ideal for highway rides and weekend trips.',
    features: ['Dual-channel ABS', 'Quick shifter', 'LED headlamp', 'Digital meter', 'Phone holder'],
  },
  {
    id: 'bk-002', modelId: 'yamaha-fzs-v3', areaId: 'dhaka-mirpur', ownerId: 'own-01', year: 2023, transmission: 'manual',
    pricing: { hour: 180, day: 1200, month: 24000 }, rating: 4.8, reviewCount: 126, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: true, listedAt: '2026-10-02',
    condition: 'good', odometerKm: 18400, deposit: 8000,
    description: 'Comfortable, fuel-efficient commuter. Great for daily office rides around Mirpur and Mohakhali.',
    features: ['Single-channel ABS', 'Digital meter', 'Phone holder', 'Rain cover'],
  },
  {
    id: 'bk-003', modelId: 'suzuki-gixxer-sf', areaId: 'dhaka-gulshan', ownerId: 'own-03', year: 2023, transmission: 'manual',
    pricing: { hour: 230, day: 1500, month: 30000 }, rating: 4.7, reviewCount: 64, availability: 'booked',
    isVerified: true, doorstepDelivery: false, isFeatured: false, listedAt: '2026-11-12',
    condition: 'excellent', odometerKm: 9100, deposit: 10000,
    description: 'Well-kept Gixxer SF with a sporty fairing and relaxed seating. Pickup from Gulshan 2.',
    features: ['LED headlamp', 'Digital meter', 'USB charging'],
  },
  {
    id: 'bk-004', modelId: 'honda-hornet-2', areaId: 'dhaka-dhanmondi', ownerId: 'own-02', year: 2024, transmission: 'manual',
    pricing: { hour: 250, day: 1600, month: 32000 }, rating: 4.8, reviewCount: 57, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: true, listedAt: '2026-11-20',
    condition: 'excellent', odometerKm: 4800, deposit: 12000,
    description: 'Punchy 184cc street bike with golden USD forks. Fresh tyres and a full service before every rental.',
    features: ['Single-channel ABS', 'USD front forks', 'LED lighting', 'Digital meter'],
  },
  {
    id: 'bk-005', modelId: 'bajaj-pulsar-n160', areaId: 'dhaka-uttara', ownerId: 'own-04', year: 2023, transmission: 'manual',
    pricing: { hour: 170, day: 1100, month: 22000 }, rating: 4.5, reviewCount: 52, availability: 'available',
    isVerified: false, doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-25',
    condition: 'good', odometerKm: 21000, deposit: 8000,
    description: 'Muscular N160 with dual-channel ABS. Bike papers are being verified by BairHo.',
    features: ['Dual-channel ABS', 'Digital meter', 'Phone holder'],
  },
  {
    id: 'bk-006', modelId: 'suzuki-v-strom-sx', areaId: 'ctg-agrabad', ownerId: 'own-05', year: 2024, transmission: 'manual',
    pricing: { hour: 450, day: 3200, month: 60000 }, rating: 5.0, reviewCount: 12, availability: 'available',
    isVerified: true, doorstepDelivery: false, isFeatured: true, listedAt: '2026-11-28',
    condition: 'excellent', odometerKm: 3500, deposit: 20000,
    description: 'Adventure-ready V-Strom SX for trips to Bandarban, Rangamati and Cox’s Bazar. Luggage rack included.',
    features: ['Dual-channel ABS', 'Luggage rack', 'Hand guards', 'USB charging', 'Bluetooth meter'],
  },
  {
    id: 'bk-007', modelId: 'yamaha-mt-15', areaId: 'dhaka-bashundhara', ownerId: 'own-06', year: 2024, transmission: 'manual',
    pricing: { hour: 300, day: 1900, month: 38000 }, rating: 4.7, reviewCount: 33, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-18',
    condition: 'excellent', odometerKm: 7300, deposit: 12000,
    description: 'Aggressive naked styling with the R15 engine. Delivered anywhere in Bashundhara R/A.',
    features: ['Single-channel ABS', 'LED headlamp', 'Digital meter', 'Phone holder'],
  },
  {
    id: 'bk-008', modelId: 'suzuki-gsx-r150', areaId: 'dhaka-gulshan', ownerId: 'own-02', year: 2023, transmission: 'manual',
    pricing: { hour: 320, day: 2000, month: 40000 }, rating: 4.6, reviewCount: 28, availability: 'maintenance',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-09-15',
    condition: 'good', odometerKm: 15600, deposit: 15000,
    description: 'Lightweight sport bike with keyless ignition. Currently in for scheduled maintenance.',
    features: ['Dual-channel ABS', 'Keyless ignition', 'LED headlamp'],
  },
  {
    id: 'bk-009', modelId: 'honda-x-blade', areaId: 'dhaka-mohammadpur', ownerId: 'own-08', year: 2022, transmission: 'manual',
    pricing: { hour: 160, day: 1000, month: 20000 }, rating: 4.4, reviewCount: 97, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-08-30',
    condition: 'good', odometerKm: 26800, deposit: 6000,
    description: 'Reliable everyday bike with an easy clutch. Popular with students and delivery riders.',
    features: ['Single-channel ABS', 'LED headlamp', 'Rain cover'],
  },
  {
    id: 'bk-010', modelId: 'bajaj-pulsar-n250', areaId: 'dhaka-uttara', ownerId: 'own-02', year: 2024, transmission: 'manual',
    pricing: { hour: 300, day: 1900, month: 37000 }, rating: 4.6, reviewCount: 22, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-29',
    condition: 'excellent', odometerKm: 2900, deposit: 15000,
    description: 'Torquey 250cc naked bike, great for two-up highway rides.',
    features: ['Dual-channel ABS', 'USD front forks', 'Digital meter', 'USB charging'],
  },
  {
    id: 'bk-011', modelId: 'honda-nx200', areaId: 'sylhet-zindabazar', ownerId: 'own-07', year: 2024, transmission: 'manual',
    pricing: { hour: 280, day: 1800, month: 36000 }, rating: 4.8, reviewCount: 19, availability: 'available',
    isVerified: true, doorstepDelivery: false, isFeatured: true, listedAt: '2026-11-22',
    condition: 'excellent', odometerKm: 5100, deposit: 12000,
    description: 'Upright, comfortable crossover for exploring Sylhet’s tea gardens and Jaflong.',
    features: ['Dual-channel ABS', 'Hand guards', 'Windscreen', 'Digital meter'],
  },
  {
    id: 'bk-012', modelId: 'lifan-kpt-150', areaId: 'ctg-gec', ownerId: 'own-04', year: 2023, transmission: 'manual',
    pricing: { hour: 200, day: 1300, month: 26000 }, rating: 4.3, reviewCount: 31, availability: 'available',
    isVerified: false, doorstepDelivery: true, isFeatured: false, listedAt: '2026-10-21',
    condition: 'fair', odometerKm: 31200, deposit: 8000,
    description: 'Budget touring bike with a tall stance. Some cosmetic scratches; mechanically sound.',
    features: ['Windscreen', 'Luggage rack', 'Digital meter'],
  },
  {
    id: 'bk-013', modelId: 'suzuki-gixxer', areaId: 'dhaka-mirpur', ownerId: 'own-01', year: 2022, transmission: 'manual',
    pricing: { hour: 190, day: 1250, month: 25000 }, rating: 4.5, reviewCount: 88, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-07-11',
    condition: 'good', odometerKm: 22500, deposit: 8000,
    description: 'Classic Gixxer naked, light and nimble in city traffic. Owner lives near Mirpur 10.',
    features: ['Digital meter', 'Phone holder', 'Rain cover'],
  },
  {
    id: 'bk-014', modelId: 'yamaha-r15-v3', areaId: 'dhaka-dhanmondi', ownerId: 'own-03', year: 2022, transmission: 'manual',
    pricing: { hour: 280, day: 1800, month: 35000 }, rating: 4.6, reviewCount: 74, availability: 'booked',
    isVerified: true, doorstepDelivery: false, isFeatured: false, listedAt: '2026-09-03',
    condition: 'good', odometerKm: 19800, deposit: 12000,
    description: 'Fan-favourite R15 V3 with variable valve actuation. Pickup from Dhanmondi 27.',
    features: ['LED headlamp', 'Digital meter', 'Slipper clutch'],
  },
  {
    id: 'bk-015', modelId: 'gpx-demon-gr165r', areaId: 'dhaka-banani', ownerId: 'own-02', year: 2023, transmission: 'manual',
    pricing: { hour: 260, day: 1700, month: 33000 }, rating: 4.4, reviewCount: 26, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-15',
    condition: 'good', odometerKm: 11200, deposit: 10000,
    description: 'Striking sport-tourer styling with a comfortable riding position.',
    features: ['LED lighting', 'Digital meter', 'USB charging'],
  },
  {
    id: 'bk-016', modelId: 'yamaha-fzs-v4', areaId: 'dhaka-gulshan', ownerId: 'own-02', year: 2025, transmission: 'manual',
    pricing: { hour: 200, day: 1350, month: 27000 }, rating: 4.9, reviewCount: 15, availability: 'available',
    isVerified: true, doorstepDelivery: true, isFeatured: false, listedAt: '2026-11-26',
    condition: 'excellent', odometerKm: 1800, deposit: 8000,
    description: 'Latest FZS V4 with Bluetooth connectivity. Nearly new.',
    features: ['Single-channel ABS', 'Bluetooth meter', 'LED headlamp', 'Phone holder'],
  },
  {
    id: 'bk-017', modelId: 'yamaha-fzs-v2', areaId: 'dhaka-mohammadpur', ownerId: 'own-08', year: 2021, transmission: 'manual',
    pricing: { hour: 150, day: 950, month: 19000 }, rating: 4.3, reviewCount: 112, availability: 'available',
    isVerified: true, doorstepDelivery: false, isFeatured: false, listedAt: '2026-06-19',
    condition: 'fair', deposit: 6000,
    description: 'Dependable FZS V2 at a budget price. Odometer reading not provided by the owner.',
    features: ['Digital meter', 'Rain cover'],
  },
];

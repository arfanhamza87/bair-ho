/**
 * DEVELOPMENT-ONLY listings. Approved ones are the 17 bikes in the mobile sample
 * data (same ids, models, areas, owners and prices); pending and rejected ones are extra
 * examples for the approval screens. Registration numbers are invented.
 */
import type { Listing } from '@/lib/types';

const ALL_PAPERS = { registrationFront: true, registrationBack: true, taxToken: true, insurance: true };
const NO_INSURANCE = { ...ALL_PAPERS, insurance: false };

type Seed = Pick<Listing, 'id' | 'modelId' | 'ownerId' | 'area' | 'city' | 'year' | 'color' | 'pricing'>;

const APPROVED: Seed[] = [
  { id: 'bk-001', modelId: 'yamaha-r15-v4', ownerId: 'own-02', area: 'Banani', city: 'Dhaka', year: 2024, pricing: { hour: 350, day: 2200, month: 45000 }, color: 'Racing Blue' },
  { id: 'bk-002', modelId: 'yamaha-fzs-v3', ownerId: 'own-01', area: 'Mirpur', city: 'Dhaka', year: 2023, pricing: { hour: 180, day: 1200, month: 24000 }, color: 'Matte Black' },
  { id: 'bk-003', modelId: 'suzuki-gixxer-sf', ownerId: 'own-03', area: 'Gulshan', city: 'Dhaka', year: 2023, pricing: { hour: 230, day: 1500, month: 30000 }, color: 'Triton Blue' },
  { id: 'bk-004', modelId: 'honda-hornet-2', ownerId: 'own-02', area: 'Dhanmondi', city: 'Dhaka', year: 2024, pricing: { hour: 250, day: 1600, month: 32000 }, color: 'Pearl Red' },
  { id: 'bk-005', modelId: 'bajaj-pulsar-n160', ownerId: 'own-04', area: 'Uttara', city: 'Dhaka', year: 2023, pricing: { hour: 170, day: 1100, month: 22000 }, color: 'Racing Red' },
  { id: 'bk-006', modelId: 'suzuki-v-strom-sx', ownerId: 'own-05', area: 'Agrabad', city: 'Chattogram', year: 2024, pricing: { hour: 450, day: 3200, month: 60000 }, color: 'Champion Yellow' },
  { id: 'bk-007', modelId: 'yamaha-mt-15', ownerId: 'own-06', area: 'Bashundhara', city: 'Dhaka', year: 2024, pricing: { hour: 300, day: 1900, month: 38000 }, color: 'Cyan Storm' },
  { id: 'bk-008', modelId: 'suzuki-gsx-r150', ownerId: 'own-02', area: 'Gulshan', city: 'Dhaka', year: 2023, pricing: { hour: 320, day: 2000, month: 40000 }, color: 'Metallic Grey' },
  { id: 'bk-009', modelId: 'honda-x-blade', ownerId: 'own-08', area: 'Mohammadpur', city: 'Dhaka', year: 2022, pricing: { hour: 160, day: 1000, month: 20000 }, color: 'Matte Marvel Blue' },
  { id: 'bk-010', modelId: 'bajaj-pulsar-n250', ownerId: 'own-02', area: 'Uttara', city: 'Dhaka', year: 2024, pricing: { hour: 300, day: 1900, month: 37000 }, color: 'Techno Grey' },
  { id: 'bk-011', modelId: 'honda-nx200', ownerId: 'own-07', area: 'Zindabazar', city: 'Sylhet', year: 2024, pricing: { hour: 280, day: 1800, month: 36000 }, color: 'Athletic Blue' },
  { id: 'bk-012', modelId: 'lifan-kpt-150', ownerId: 'own-04', area: 'GEC Circle', city: 'Chattogram', year: 2023, pricing: { hour: 200, day: 1300, month: 26000 }, color: 'White' },
  { id: 'bk-013', modelId: 'suzuki-gixxer', ownerId: 'own-01', area: 'Mirpur', city: 'Dhaka', year: 2022, pricing: { hour: 190, day: 1250, month: 25000 }, color: 'Glass Sparkle Black' },
  { id: 'bk-014', modelId: 'yamaha-r15-v3', ownerId: 'own-03', area: 'Dhanmondi', city: 'Dhaka', year: 2022, pricing: { hour: 280, day: 1800, month: 35000 }, color: 'Thunder Grey' },
  { id: 'bk-015', modelId: 'gpx-demon-gr165r', ownerId: 'own-02', area: 'Banani', city: 'Dhaka', year: 2023, pricing: { hour: 260, day: 1700, month: 33000 }, color: 'Red Black' },
  { id: 'bk-016', modelId: 'yamaha-fzs-v4', ownerId: 'own-02', area: 'Gulshan', city: 'Dhaka', year: 2025, pricing: { hour: 200, day: 1350, month: 27000 }, color: 'Dark Matte Blue' },
  { id: 'bk-017', modelId: 'yamaha-fzs-v2', ownerId: 'own-08', area: 'Mohammadpur', city: 'Dhaka', year: 2021, pricing: { hour: 150, day: 950, month: 19000 }, color: 'Black' },
];

const pricingFor = (day: number) => ({ hour: Math.round(day / 8 / 10) * 10, day, month: day * 22 });

const plate = (city: string) => (city === 'Dhaka' ? 'DHAKA METRO' : city === 'Chattogram' ? 'CHATTA METRO' : 'SYLHET');

function approved(seed: Seed, index: number): Listing {
  const submitted = new Date(Date.UTC(2026, 4, 2 + index * 2, 6));
  return {
    id: seed.id,
    modelId: seed.modelId,
    ownerId: seed.ownerId,
    area: seed.area,
    city: seed.city,
    year: seed.year,
    color: seed.color,
    registrationNumber: `${plate(seed.city)} LA ${11 + index}-${1200 + index * 37}`,
    mileageKm: 4000 + index * 1350,
    condition: index % 4 === 0 ? 'good' : 'excellent',
    pricing: seed.pricing,
    description: 'Well-maintained bike, serviced every 2,000 km. Helmets supplied by BairHo.',
    photoCount: 6 + (index % 3),
    papers: index % 3 === 0 ? NO_INSURANCE : ALL_PAPERS,
    submittedAt: submitted.toISOString(),
    reviewedAt: new Date(submitted.getTime() + 26 * 3600_000).toISOString(),
    status: 'approved',
    rejectionReason: null,
  };
}

const PENDING: Listing[] = [
  {
    id: 'bk-101', modelId: 'yamaha-r15-v4', ownerId: 'own-09', area: 'Dhanmondi', city: 'Dhaka', year: 2025, color: 'Metallic Red',
    registrationNumber: 'DHAKA METRO LA 31-4518', mileageKm: 2100, condition: 'excellent', pricing: pricingFor(2300),
    description: 'Almost new R15 V4, first owner. Garage kept.', photoCount: 8, papers: ALL_PAPERS,
    submittedAt: '2026-11-30T15:20:00+06:00', reviewedAt: null, status: 'pending', rejectionReason: null,
  },
  {
    id: 'bk-102', modelId: 'honda-hornet-2', ownerId: 'own-10', area: 'Uttara', city: 'Dhaka', year: 2024, color: 'Matte Axis Grey',
    registrationNumber: 'DHAKA METRO LA 29-7702', mileageKm: 9800, condition: 'good', pricing: pricingFor(1800),
    description: 'Shop bike, serviced monthly. Pickup from Sector 7.', photoCount: 6, papers: NO_INSURANCE,
    submittedAt: '2026-11-30T11:05:00+06:00', reviewedAt: null, status: 'pending', rejectionReason: null,
  },
  {
    id: 'bk-103', modelId: 'bajaj-pulsar-n160', ownerId: 'own-10', area: 'Uttara', city: 'Dhaka', year: 2023, color: 'Pearl White',
    registrationNumber: 'DHAKA METRO LA 27-3391', mileageKm: 15400, condition: 'good', pricing: pricingFor(1250),
    description: 'Reliable daily rider with new tyres (Oct 2026).', photoCount: 7, papers: ALL_PAPERS,
    submittedAt: '2026-11-29T18:40:00+06:00', reviewedAt: null, status: 'pending', rejectionReason: null,
  },
  {
    id: 'bk-104', modelId: 'suzuki-gixxer', ownerId: 'own-04', area: 'Agrabad', city: 'Chattogram', year: 2021, color: 'Black Red',
    registrationNumber: 'CHATTA METRO LA 14-0927', mileageKm: 28700, condition: 'fair', pricing: pricingFor(1000),
    description: 'Older Gixxer, runs well. Small scratch on the tank.', photoCount: 6, papers: NO_INSURANCE,
    submittedAt: '2026-11-28T09:15:00+06:00', reviewedAt: null, status: 'pending', rejectionReason: null,
  },
  {
    id: 'bk-105', modelId: 'other', ownerId: 'own-09', area: 'Mirpur', city: 'Dhaka', year: 2024, color: 'Blue',
    registrationNumber: 'DHAKA METRO LA 30-1184', mileageKm: 6000, condition: 'excellent', pricing: pricingFor(1500),
    description: 'Model not in the list: TVS Apache RTR 160 4V (owner chose "Other").', photoCount: 6, papers: ALL_PAPERS,
    submittedAt: '2026-11-27T20:30:00+06:00', reviewedAt: null, status: 'pending', rejectionReason: null,
  },
];

const REJECTED: Listing[] = [
  {
    id: 'bk-201', modelId: 'yamaha-fzs-v2', ownerId: 'own-06', area: 'Bashundhara', city: 'Dhaka', year: 2019, color: 'Grey',
    registrationNumber: 'DHAKA METRO HA 12-5530', mileageKm: 41200, condition: 'fair', pricing: pricingFor(1000),
    description: 'Second bike for rent.', photoCount: 6, papers: { ...NO_INSURANCE, taxToken: false },
    submittedAt: '2026-11-18T13:00:00+06:00', reviewedAt: '2026-11-19T10:30:00+06:00', status: 'rejected',
    rejectionReason: 'Tax token photo is missing. Please upload a clear photo of a valid tax token.',
  },
  {
    id: 'bk-202', modelId: 'suzuki-gsx-r150', ownerId: 'own-08', area: 'Mohammadpur', city: 'Dhaka', year: 2023, color: 'Blue White',
    registrationNumber: 'DHAKA METRO LA 26-8841', mileageKm: 12000, condition: 'good', pricing: pricingFor(2100),
    description: 'Sport bike, minor scratches.', photoCount: 6, papers: ALL_PAPERS,
    submittedAt: '2026-11-10T16:45:00+06:00', reviewedAt: '2026-11-11T12:00:00+06:00', status: 'rejected',
    rejectionReason: 'Bike photos are blurry and the engine photo shows a different bike. Please retake all six photos.',
  },
  {
    id: 'bk-203', modelId: 'honda-x-blade', ownerId: 'own-04', area: 'GEC Circle', city: 'Chattogram', year: 2022, color: 'Red',
    registrationNumber: 'CHATTA METRO LA 13-2207', mileageKm: 19500, condition: 'good', pricing: pricingFor(1200),
    description: 'Daily commuter.', photoCount: 6, papers: ALL_PAPERS,
    submittedAt: '2026-10-29T11:20:00+06:00', reviewedAt: '2026-10-30T09:10:00+06:00', status: 'rejected',
    rejectionReason: 'The name on the registration does not match the owner’s verified identity.',
  },
];

export const MOCK_LISTINGS: Listing[] = [...PENDING, ...APPROVED.map(approved), ...REJECTED];

/** DEVELOPMENT-ONLY catalogue. Same categories and models as the mobile sample data. */
import type { BikeModel, Brand, Category } from '@/lib/types';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'sport', label: 'Sports', description: 'Fully faired, track-inspired' },
  { id: 'naked', label: 'Naked / Street', description: 'Agile city and highway rides' },
  { id: 'adventure', label: 'Adventure / Touring', description: 'Long trips and rough roads' },
];

export const MOCK_BRANDS: Brand[] = [
  { id: 'yamaha', name: 'Yamaha', country: 'Japan' },
  { id: 'suzuki', name: 'Suzuki', country: 'Japan' },
  { id: 'honda', name: 'Honda', country: 'Japan' },
  { id: 'bajaj', name: 'Bajaj', country: 'India' },
  { id: 'gpx', name: 'GPX', country: 'Thailand' },
  { id: 'lifan', name: 'Lifan', country: 'China' },
];

export const MOCK_MODELS: BikeModel[] = [
  { id: 'yamaha-r15-v3', brandId: 'yamaha', name: 'R15 V3', categoryId: 'sport', engineCc: 155 },
  { id: 'yamaha-r15-v4', brandId: 'yamaha', name: 'R15 V4', categoryId: 'sport', engineCc: 155 },
  { id: 'gpx-demon-gr165r', brandId: 'gpx', name: 'Demon GR165R', categoryId: 'sport', engineCc: 165 },
  { id: 'suzuki-gsx-r150', brandId: 'suzuki', name: 'GSX-R150', categoryId: 'sport', engineCc: 147 },
  { id: 'yamaha-mt-15', brandId: 'yamaha', name: 'MT-15', categoryId: 'sport', engineCc: 155 },
  { id: 'suzuki-gixxer', brandId: 'suzuki', name: 'Gixxer', categoryId: 'naked', engineCc: 155 },
  { id: 'suzuki-gixxer-sf', brandId: 'suzuki', name: 'Gixxer SF', categoryId: 'naked', engineCc: 155 },
  { id: 'bajaj-pulsar-n160', brandId: 'bajaj', name: 'Pulsar N160', categoryId: 'naked', engineCc: 165 },
  { id: 'bajaj-pulsar-n250', brandId: 'bajaj', name: 'Pulsar N250', categoryId: 'naked', engineCc: 249 },
  { id: 'honda-x-blade', brandId: 'honda', name: 'X-Blade', categoryId: 'naked', engineCc: 162 },
  { id: 'honda-hornet-2', brandId: 'honda', name: 'Hornet 2.0', categoryId: 'naked', engineCc: 184 },
  { id: 'yamaha-fzs-v2', brandId: 'yamaha', name: 'FZS V2', categoryId: 'naked', engineCc: 149 },
  { id: 'yamaha-fzs-v3', brandId: 'yamaha', name: 'FZS V3', categoryId: 'naked', engineCc: 149 },
  { id: 'yamaha-fzs-v4', brandId: 'yamaha', name: 'FZS V4', categoryId: 'naked', engineCc: 149 },
  { id: 'suzuki-v-strom-sx', brandId: 'suzuki', name: 'V-Strom SX', categoryId: 'adventure', engineCc: 249 },
  { id: 'honda-nx200', brandId: 'honda', name: 'NX200', categoryId: 'adventure', engineCc: 184 },
  { id: 'lifan-kpt-150', brandId: 'lifan', name: 'KPT 150', categoryId: 'adventure', engineCc: 150 },
];

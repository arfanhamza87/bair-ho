/**
 * DEVELOPMENT-ONLY catalogue: categories, models and service areas.
 * Shaped like the future database tables (bike_categories, bike_models, areas).
 * Never import this outside src/features/bikes/api.ts.
 *
 * SPECS were researched on 2026-11-30 from manufacturer and Bangladesh market
 * listing sites (sources per model). Listing sites often disagree; a figure is
 * only included when sources roughly agree, otherwise it is left out.
 *
 * PHOTOS are freely licensed images from Wikimedia Commons (CC BY-SA 4.0).
 * The licence requires credit: author, licence and source are shown in the app.
 * Models without a suitable free photo intentionally have none.
 */
import type { BikeCategory, BikeModel, BikePhoto, ServiceArea } from '@/types/bike';

export const MOCK_CATEGORIES: readonly BikeCategory[] = [
  { id: 'sport', label: 'Sports', tagline: 'Fully faired, track-inspired' },
  { id: 'naked', label: 'Naked / Street', tagline: 'Agile city and highway rides' },
  { id: 'adventure', label: 'Adventure / Touring', tagline: 'Long trips and rough roads' },
];

const CC_BY_SA_4 = { license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0' };
const commons = (file: string, thumbPath: string, author: string, note?: string): BikePhoto => ({
  url: `https://thumb.wikimedia.org/wikipedia/commons/thumb/${thumbPath}`,
  author,
  ...CC_BY_SA_4,
  sourceUrl: `https://commons.wikimedia.org/wiki/File:${file}`,
  ...(note ? { note } : {}),
});

export const MOCK_MODELS: readonly BikeModel[] = [
  // ---------------------------------------------------------------- Sports
  {
    id: 'yamaha-r15-v3', brand: 'Yamaha', name: 'R15 V3', category: 'sport', engineCc: 155,
    specs: {
      power: '18.6 PS @ 10,000 rpm', torque: '14.1 Nm @ 8,500 rpm', weightKg: 142, fuelTankL: 11,
      source: { label: '91wheels', url: 'https://91wheels.com/bikes/yamaha/yzf-r15-v3-bs6/specifications' },
    },
    photos: [commons('Yamaha_R15_V3.0.jpg', 'b/bc/Yamaha_R15_V3.0.jpg/1280px-Yamaha_R15_V3.0.jpg', 'Akshayanil919')],
  },
  {
    id: 'yamaha-r15-v4', brand: 'Yamaha', name: 'R15 V4', category: 'sport', engineCc: 155,
    specs: {
      power: '18.4 PS @ 10,000 rpm', torque: '14.2 Nm @ 7,500 rpm', weightKg: 142,
      source: { label: 'MotorcycleBD', url: 'https://motorcyclebd.com/specs/yamaha-r15-v4' },
    },
    photos: [commons('Yamaha_R15_v4_bike.jpg', '6/6e/Yamaha_R15_v4_bike.jpg/1280px-Yamaha_R15_v4_bike.jpg', 'Kamalnath P')],
  },
  {
    id: 'gpx-demon-gr165r', brand: 'GPX', name: 'Demon GR165R', category: 'sport', engineCc: 165,
    specs: {
      power: '17.8 bhp @ 9,000 rpm', torque: '16.0 Nm @ 6,500 rpm', weightKg: 155, fuelTankL: 11,
      source: { label: 'MotorcycleFair', url: 'https://www.motorcyclefair.com/compare/gpx-demon-gr165r' },
    },
    photos: [],
  },
  {
    id: 'suzuki-gsx-r150', brand: 'Suzuki', name: 'GSX-R150', category: 'sport', engineCc: 147,
    specs: {
      power: '18.9 bhp @ 10,500 rpm', weightKg: 131, abs: 'dual',
      source: { label: 'MotorcycleValley', url: 'https://www.motorcyclevalley.com/specs/suzuki-gsx-r-150' },
    },
    photos: [commons(
      '2022_Suzuki_GSX-R150_Mandalika_Limited_Edition.jpg',
      '7/7b/2022_Suzuki_GSX-R150_Mandalika_Limited_Edition.jpg/1280px-2022_Suzuki_GSX-R150_Mandalika_Limited_Edition.jpg',
      'Haysnawri10',
      'Shown in a limited-edition livery.',
    )],
  },
  {
    id: 'yamaha-mt-15', brand: 'Yamaha', name: 'MT-15', category: 'sport', engineCc: 155,
    specs: {
      power: '18.1 bhp @ 10,000 rpm', torque: '14.1 Nm @ 7,500 rpm', weightKg: 139,
      source: { label: 'MotorcycleValley', url: 'https://www.motorcyclevalley.com/specs/yamaha-mt-15-v2' },
    },
    photos: [
      commons('Yamaha_MT_15_Green_version.jpg', 'b/b2/Yamaha_MT_15_Green_version.jpg/1280px-Yamaha_MT_15_Green_version.jpg', 'Ganesh Mohan T'),
      commons('Yamaha_MT_15_Green_version_3.jpg', 'f/f7/Yamaha_MT_15_Green_version_3.jpg/1280px-Yamaha_MT_15_Green_version_3.jpg', 'Ganesh Mohan T'),
    ],
  },
  // -------------------------------------------------------- Naked / Street
  {
    id: 'suzuki-gixxer', brand: 'Suzuki', name: 'Gixxer', category: 'naked', engineCc: 155,
    specs: {
      power: '14.1 PS @ 8,000 rpm', weightKg: 140,
      source: { label: 'MotorcycleBD', url: 'https://www.motorcyclebd.com/specs/suzuki-gixxer-155-fi-abs' },
    },
    photos: [
      commons('Suzuki_Gixxer_155cc_DD_black.jpg', 'b/b6/Suzuki_Gixxer_155cc_DD_black.jpg/1280px-Suzuki_Gixxer_155cc_DD_black.jpg', 'NahidHossain'),
      commons('Suzuki_Gixxer_155cc_DD_black_edition.jpg', '4/48/Suzuki_Gixxer_155cc_DD_black_edition.jpg/1280px-Suzuki_Gixxer_155cc_DD_black_edition.jpg', 'NahidHossain'),
    ],
  },
  {
    id: 'suzuki-gixxer-sf', brand: 'Suzuki', name: 'Gixxer SF', category: 'naked', engineCc: 155,
    specs: {
      torque: '14 Nm @ 6,000 rpm', weightKg: 140,
      source: { label: 'DeshiBiker', url: 'https://deshibiker.com/bike-specs/suzuki-gixxer-sf-155' },
    },
    photos: [],
  },
  {
    id: 'bajaj-pulsar-n160', brand: 'Bajaj', name: 'Pulsar N160', category: 'naked', engineCc: 165,
    specs: {
      power: '16 PS @ 8,750 rpm', torque: '14.65 Nm @ 6,750 rpm', abs: 'dual',
      source: { label: 'Bajaj Auto Bangladesh', url: 'https://www.bajajauto.com/en-bd/bikes/pulsar-n160-single-seat' },
    },
    photos: [],
  },
  {
    id: 'bajaj-pulsar-n250', brand: 'Bajaj', name: 'Pulsar N250', category: 'naked', engineCc: 249,
    specs: {
      power: '24.2 bhp @ 8,750 rpm', torque: '21.5 Nm @ 6,500 rpm', weightKg: 162, abs: 'dual',
      source: { label: 'MotorcycleBD', url: 'https://motorcyclebd.com/specs/bajaj-pulsar-n250' },
    },
    photos: [],
  },
  {
    id: 'honda-x-blade', brand: 'Honda', name: 'X-Blade', category: 'naked', engineCc: 162,
    specs: {
      power: '13.9 bhp @ 8,500 rpm', weightKg: 140, abs: 'single',
      source: { label: 'BikeBD', url: 'https://www.bikebd.com/ev/honda-x-blade-160-fi-abs' },
    },
    photos: [],
  },
  {
    id: 'honda-hornet-2', brand: 'Honda', name: 'Hornet 2.0', category: 'naked', engineCc: 184,
    specs: {
      power: '17 HP @ 8,500 rpm', torque: '16.1 Nm @ 6,000 rpm', weightKg: 142, abs: 'single',
      source: { label: 'MotorcycleBD', url: 'https://motorcyclebd.com/specs/honda-hornet-200' },
    },
    photos: [
      commons('Honda_Hornet_2.0_Repsol_Edition.jpg', '6/6d/Honda_Hornet_2.0_Repsol_Edition.jpg/1280px-Honda_Hornet_2.0_Repsol_Edition.jpg', 'Birmallow', 'Shown in Repsol Edition livery.'),
      commons('Honda_Hornet_2.jpg', '0/06/Honda_Hornet_2.jpg/1280px-Honda_Hornet_2.jpg', 'Ganesh Mohan T'),
      commons('Honda_Hornet_3.jpg', '2/29/Honda_Hornet_3.jpg/1280px-Honda_Hornet_3.jpg', 'Ganesh Mohan T'),
    ],
  },
  {
    id: 'yamaha-fzs-v2', brand: 'Yamaha', name: 'FZS V2', category: 'naked', engineCc: 149,
    specs: {
      source: { label: 'DeshiBiker', url: 'https://deshibiker.com/compare-bike/yamaha-fzs-v2-vs-yamaha-fzs-v3-vs-yamaha-fzs-v4' },
    },
    photos: [],
  },
  {
    id: 'yamaha-fzs-v3', brand: 'Yamaha', name: 'FZS V3', category: 'naked', engineCc: 149,
    specs: {
      power: '13.0 bhp @ 8,000 rpm',
      source: { label: 'MotorcycleValley', url: 'https://www.motorcyclevalley.com/specs/yamaha-fzs-v3-vintage-edition' },
    },
    photos: [],
  },
  {
    id: 'yamaha-fzs-v4', brand: 'Yamaha', name: 'FZS V4', category: 'naked', engineCc: 149,
    specs: {
      power: '12.2 bhp @ 7,250 rpm', torque: '13.3 Nm @ 5,500 rpm', weightKg: 135, abs: 'single',
      source: { label: 'BikeBD', url: 'https://www.bikebd.com/price/yamaha-fzs-v4/specifications' },
    },
    photos: [],
  },
  // --------------------------------------------------- Adventure / Touring
  {
    id: 'suzuki-v-strom-sx', brand: 'Suzuki', name: 'V-Strom SX', category: 'adventure', engineCc: 249,
    specs: {
      power: '26.1 bhp @ 9,300 rpm', torque: '22.2 Nm @ 7,300 rpm', weightKg: 167, fuelTankL: 12, abs: 'dual',
      source: { label: 'BikeBD', url: 'https://bikebd.com/price/suzuki-v-strom-sx/specifications' },
    },
    photos: [
      commons(
        '2022_Suzuki_V-Strom_SX_250_(20221105).jpg',
        '8/84/2022_Suzuki_V-Strom_SX_250_%2820221105%29.jpg/1280px-2022_Suzuki_V-Strom_SX_250_%2820221105%29.jpg',
        'オーバードライブ83',
      ),
      commons('2023_Suzuki_V-Strom_SX_250_front.jpg', 'f/f3/2023_Suzuki_V-Strom_SX_250_front.jpg/1280px-2023_Suzuki_V-Strom_SX_250_front.jpg', 'Haysnawri10'),
      commons('2023_Suzuki_V-Strom_SX_250_rear.jpg', 'f/f8/2023_Suzuki_V-Strom_SX_250_rear.jpg/1280px-2023_Suzuki_V-Strom_SX_250_rear.jpg', 'Haysnawri10'),
    ],
  },
  {
    id: 'honda-nx200', brand: 'Honda', name: 'NX200', category: 'adventure', engineCc: 184,
    specs: {
      torque: '15.1 Nm @ 6,000 rpm', weightKg: 147, abs: 'dual',
      source: { label: 'BikeBD', url: 'https://bikebd.com/price/honda-nx200/specifications' },
    },
    photos: [commons(
      'Honda_CB200X_4.jpg',
      '2/2b/Honda_CB200X_4.jpg/1280px-Honda_CB200X_4.jpg',
      'Ganesh Mohan T',
      'Photo shows the Honda CB200X, the NX200’s predecessor with a near-identical design.',
    )],
  },
  {
    id: 'lifan-kpt-150', brand: 'Lifan', name: 'KPT 150', category: 'adventure', engineCc: 150,
    specs: {
      power: '14.8 bhp @ 8,500 rpm', torque: '14 Nm @ 6,500 rpm', weightKg: 150,
      source: { label: 'MotorcycleBD', url: 'https://www.motorcyclebd.com/specs/lifan-kpt-150' },
    },
    photos: [],
  },
];

export const MOCK_AREAS: readonly ServiceArea[] = [
  { id: 'dhaka-gulshan', name: 'Gulshan', city: 'Dhaka' },
  { id: 'dhaka-banani', name: 'Banani', city: 'Dhaka' },
  { id: 'dhaka-dhanmondi', name: 'Dhanmondi', city: 'Dhaka' },
  { id: 'dhaka-mirpur', name: 'Mirpur', city: 'Dhaka' },
  { id: 'dhaka-uttara', name: 'Uttara', city: 'Dhaka' },
  { id: 'dhaka-bashundhara', name: 'Bashundhara', city: 'Dhaka' },
  { id: 'dhaka-mohammadpur', name: 'Mohammadpur', city: 'Dhaka' },
  { id: 'ctg-agrabad', name: 'Agrabad', city: 'Chattogram' },
  { id: 'ctg-gec', name: 'GEC Circle', city: 'Chattogram' },
  { id: 'sylhet-zindabazar', name: 'Zindabazar', city: 'Sylhet' },
];

/**
 * DEVELOPMENT-ONLY helmet stock (BairHo supplies helmets). Names are generic
 * product names, not real brands. Prices per day are SAMPLE figures until the
 * owner sets them. Never import this outside src/features/helmets/api.ts.
 */
import type { Helmet } from '@/types/helmet';

export const MOCK_HELMETS: readonly Helmet[] = [
  {
    id: 'hm-ff-pro',
    name: 'Full Face Pro',
    category: 'full_face',
    pricePerDay: 60,
    stock: { S: 3, M: 6, L: 5, XL: 2 },
    description: 'Maximum protection with a clear anti-scratch visor. Best for highways.',
  },
  {
    id: 'hm-ff-sport',
    name: 'Full Face Sport',
    category: 'full_face',
    pricePerDay: 70,
    stock: { S: 0, M: 2, L: 3, XL: 1 },
    description: 'Aerodynamic shell and extra vents for sport bikes.',
  },
  {
    id: 'hm-modular',
    name: 'Modular Flip-Up',
    category: 'modular',
    pricePerDay: 70,
    stock: { S: 1, M: 3, L: 2, XL: 0 },
    description: 'Chin bar flips up for easy talking at stops. Great for touring.',
  },
  {
    id: 'hm-open-city',
    name: 'Open Face City',
    category: 'open_face',
    pricePerDay: 40,
    stock: { S: 4, M: 5, L: 5, XL: 3 },
    description: 'Light and airy for short city rides, with a full-length visor.',
  },
  {
    id: 'hm-open-classic',
    name: 'Open Face Classic',
    category: 'open_face',
    pricePerDay: 40,
    stock: { S: 2, M: 0, L: 3, XL: 2 },
    description: 'Retro style with a comfortable padded liner.',
  },
];

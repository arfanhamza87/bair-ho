/** DEVELOPMENT-ONLY helmet stock. Same SAMPLE products and prices as the mobile app. */
import type { Helmet } from '@/lib/types';

export const MOCK_HELMETS: Helmet[] = [
  { id: 'hm-ff-pro', name: 'Full Face Pro', type: 'full_face', pricePerDay: 60, stock: { S: 3, M: 6, L: 5, XL: 2 }, active: true },
  { id: 'hm-ff-sport', name: 'Full Face Sport', type: 'full_face', pricePerDay: 70, stock: { S: 0, M: 2, L: 3, XL: 1 }, active: true },
  { id: 'hm-modular', name: 'Modular Flip-Up', type: 'modular', pricePerDay: 70, stock: { S: 1, M: 3, L: 2, XL: 0 }, active: true },
  { id: 'hm-open-city', name: 'Open Face City', type: 'open_face', pricePerDay: 40, stock: { S: 4, M: 5, L: 5, XL: 3 }, active: true },
  { id: 'hm-open-classic', name: 'Open Face Classic', type: 'open_face', pricePerDay: 40, stock: { S: 2, M: 0, L: 3, XL: 2 }, active: true },
];

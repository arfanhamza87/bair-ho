import { Gauge, Mountain, Zap, type LucideIcon } from 'lucide-react-native';

import type { BikeCategoryId } from '@/types/bike';

/** Icon per category (UI concern; category data itself comes from the bikes data layer). */
export const CATEGORY_ICONS: Record<BikeCategoryId, LucideIcon> = {
  sport: Gauge,
  naked: Zap,
  adventure: Mountain,
};

/**
 * Pure search, filter, sort and home-section selectors for bikes.
 * No React, no data fetching, so it is easy to test and reuse with real data.
 */
import type { Bike, BikeCategory, BikeCategoryId } from '@/types/bike';

export type BikeSort = 'recommended' | 'popular' | 'newest' | 'price_low' | 'price_high';

export const SORT_OPTIONS: { id: BikeSort; label: string }[] = [
  { id: 'recommended', label: 'Recommended' },
  { id: 'popular', label: 'Most popular' },
  { id: 'newest', label: 'Newest' },
  { id: 'price_low', label: 'Price: low to high' },
  { id: 'price_high', label: 'Price: high to low' },
];

export interface BikeFilters {
  /** Free text: model, brand, category or location. */
  query?: string;
  category?: BikeCategoryId | null;
  modelId?: string | null;
  /** Service area id; null/undefined = anywhere. */
  areaId?: string | null;
  sort?: BikeSort;
}

/** Lower-case and drop separators, so "R15 V4", "r15-v4" and "R15V4" compare equal. */
const compact = (text: string) => text.toLowerCase().replace(/[\s\-_./]+/g, '');

/**
 * Searchable tokens: each word of brand, model, category and location, plus
 * compacted multi-word names (so "r15v4" and "gsxr" also match).
 */
function searchTokens(bike: Bike, categories: readonly BikeCategory[]): string[] {
  const category = categories.find((item) => item.id === bike.model.category);
  const phrases = [
    bike.model.brand,
    bike.model.name,
    category?.label ?? bike.model.category,
    bike.area.name,
    bike.area.city,
  ];
  const words = phrases.flatMap((phrase) => phrase.split(/[\s\-/]+/));
  return [...words, ...phrases].map(compact).filter(Boolean);
}

/**
 * Every word of the query must match the START of a word in the model, brand,
 * category or location ("yam" → Yamaha; "on" does not match Honda).
 */
export function matchesQuery(bike: Bike, query: string, categories: readonly BikeCategory[]): boolean {
  const words = query.trim().split(/\s+/).map(compact).filter(Boolean);
  if (words.length === 0) return true;
  const tokens = searchTokens(bike, categories);
  return words.every((word) => tokens.some((token) => token.startsWith(word)));
}

const availabilityRank = { available: 0, booked: 1, maintenance: 2 } as const;

/** Rating weighted by review volume, so 4.8 from 120 reviews beats 5.0 from 2. */
function recommendScore(bike: Bike): number {
  return bike.rating * Math.log10(bike.reviewCount + 10);
}

export function sortBikes(bikes: readonly Bike[], sort: BikeSort = 'recommended'): Bike[] {
  const copy = [...bikes];
  switch (sort) {
    case 'popular':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'newest':
      return copy.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
    case 'price_low':
      return copy.sort((a, b) => a.pricing.day - b.pricing.day);
    case 'price_high':
      return copy.sort((a, b) => b.pricing.day - a.pricing.day);
    case 'recommended':
    default:
      return copy.sort(
        (a, b) =>
          availabilityRank[a.availability] - availabilityRank[b.availability] ||
          recommendScore(b) - recommendScore(a),
      );
  }
}

export function searchBikes(
  bikes: readonly Bike[],
  filters: BikeFilters,
  categories: readonly BikeCategory[],
): Bike[] {
  const filtered = bikes.filter(
    (bike) =>
      (!filters.category || bike.model.category === filters.category) &&
      (!filters.modelId || bike.model.id === filters.modelId) &&
      (!filters.areaId || bike.area.id === filters.areaId) &&
      matchesQuery(bike, filters.query ?? '', categories),
  );
  return sortBikes(filtered, filters.sort);
}

// ---------------------------------------------------------------------------
// Home sections
// ---------------------------------------------------------------------------

export function featuredBikes(bikes: readonly Bike[], limit = 5): Bike[] {
  return sortBikes(
    bikes.filter((bike) => bike.isFeatured),
    'recommended',
  ).slice(0, limit);
}

export function popularBikes(bikes: readonly Bike[], limit = 6): Bike[] {
  return sortBikes(bikes, 'popular').slice(0, limit);
}

export function recentlyAddedBikes(bikes: readonly Bike[], limit = 3): Bike[] {
  return sortBikes(bikes, 'newest').slice(0, limit);
}

/**
 * Recommended for the user: bikes in their selected area's city first,
 * then the best-rated elsewhere. Unavailable bikes go last.
 */
export function recommendedBikes(
  bikes: readonly Bike[],
  city: string | null,
  limit = 6,
): Bike[] {
  const ranked = sortBikes(bikes, 'recommended');
  if (!city) return ranked.slice(0, limit);
  const local = ranked.filter((bike) => bike.area.city === city);
  const others = ranked.filter((bike) => bike.area.city !== city);
  return [...local, ...others].slice(0, limit);
}

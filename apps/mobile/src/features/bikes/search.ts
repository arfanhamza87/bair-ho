/**
 * Pure search, filter, sort and section selectors for bikes.
 * No React, no data fetching, so it is easy to test and reuse with real data.
 */
import type { Bike, BikeCategory, BikeCategoryId, BikePricing } from '@/types/bike';

export type BikeSort = 'recommended' | 'price_low' | 'price_high' | 'rating' | 'newest' | 'popular';

export const SORT_OPTIONS: { id: BikeSort; label: string }[] = [
  { id: 'recommended', label: 'Best match' },
  { id: 'price_low', label: 'Price: Low to High' },
  { id: 'price_high', label: 'Price: High to Low' },
  { id: 'rating', label: 'Highest Rated' },
  { id: 'newest', label: 'Recently Added' },
  { id: 'popular', label: 'Popularity' },
];

/** Which price the user is comparing: per hour, day or month. */
export type RentalPeriod = keyof BikePricing;

export const RENTAL_PERIODS: { id: RentalPeriod; label: string }[] = [
  { id: 'hour', label: 'Hourly' },
  { id: 'day', label: 'Daily' },
  { id: 'month', label: 'Monthly' },
];

export type EngineBand = 'upto150' | '151to200' | '201plus';

export const ENGINE_BANDS: { id: EngineBand; label: string; min: number; max: number }[] = [
  { id: 'upto150', label: 'Up to 150cc', min: 0, max: 150 },
  { id: '151to200', label: '151–200cc', min: 151, max: 200 },
  { id: '201plus', label: '201cc and up', min: 201, max: Infinity },
];

export interface BikeFilters {
  /** Free text: model, brand, category or location. */
  query?: string;
  category?: BikeCategoryId | null;
  brands?: string[];
  modelIds?: string[];
  engine?: EngineBand | null;
  /** Price bounds in taka, applied to the selected rental period's price. */
  minPrice?: number | null;
  maxPrice?: number | null;
  period?: RentalPeriod;
  /** Service area id; null/undefined = anywhere. */
  areaId?: string | null;
  availableOnly?: boolean;
  sort?: BikeSort;
}

// ---------------------------------------------------------------------------
// Text search
// ---------------------------------------------------------------------------

/** Lower-case and drop separators, so "R15 V4", "r15-v4" and "R15V4" compare equal. */
const compact = (text: string) => text.toLowerCase().replace(/[\s\-_./]+/g, '');

/**
 * Searchable tokens: each word of brand, model, category and location, plus
 * compacted multi-word names (so "r15v4", "vstrom" and "gsxr" also match).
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

// ---------------------------------------------------------------------------
// Filtering and sorting
// ---------------------------------------------------------------------------

export function inEngineBand(engineCc: number, band: EngineBand): boolean {
  const range = ENGINE_BANDS.find((item) => item.id === band);
  return range ? engineCc >= range.min && engineCc <= range.max : true;
}

export function matchesFilters(bike: Bike, filters: BikeFilters, categories: readonly BikeCategory[]): boolean {
  const price = bike.pricing[filters.period ?? 'day'];
  return (
    (!filters.category || bike.model.category === filters.category) &&
    (!filters.brands?.length || filters.brands.includes(bike.model.brand)) &&
    (!filters.modelIds?.length || filters.modelIds.includes(bike.model.id)) &&
    (!filters.engine || inEngineBand(bike.model.engineCc, filters.engine)) &&
    (filters.minPrice == null || price >= filters.minPrice) &&
    (filters.maxPrice == null || price <= filters.maxPrice) &&
    (!filters.areaId || bike.area.id === filters.areaId) &&
    (!filters.availableOnly || bike.availability === 'available') &&
    matchesQuery(bike, filters.query ?? '', categories)
  );
}

const availabilityRank = { available: 0, booked: 1, maintenance: 2 } as const;

/** Rating weighted by review volume, so 4.8 from 120 reviews beats 5.0 from 2. */
function recommendScore(bike: Bike): number {
  return bike.rating * Math.log10(bike.reviewCount + 10);
}

export function sortBikes(
  bikes: readonly Bike[],
  sort: BikeSort = 'recommended',
  period: RentalPeriod = 'day',
): Bike[] {
  const copy = [...bikes];
  switch (sort) {
    case 'popular':
      return copy.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'newest':
      return copy.sort((a, b) => b.listedAt.localeCompare(a.listedAt));
    case 'rating':
      return copy.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
    case 'price_low':
      return copy.sort((a, b) => a.pricing[period] - b.pricing[period]);
    case 'price_high':
      return copy.sort((a, b) => b.pricing[period] - a.pricing[period]);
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
  return sortBikes(
    bikes.filter((bike) => matchesFilters(bike, filters, categories)),
    filters.sort,
    filters.period,
  );
}

/** Number of narrowing filters set (search text, sort and period are not counted). */
export function countActiveFilters(filters: BikeFilters): number {
  return [
    Boolean(filters.category),
    Boolean(filters.brands?.length),
    Boolean(filters.modelIds?.length),
    Boolean(filters.engine),
    filters.minPrice != null || filters.maxPrice != null,
    Boolean(filters.areaId),
    Boolean(filters.availableOnly),
  ].filter(Boolean).length;
}

// ---------------------------------------------------------------------------
// Home / Explore sections
// ---------------------------------------------------------------------------

export function featuredBikes(bikes: readonly Bike[], limit = 5): Bike[] {
  return sortBikes(bikes.filter((bike) => bike.isFeatured)).slice(0, limit);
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
export function recommendedBikes(bikes: readonly Bike[], city: string | null, limit = 6): Bike[] {
  const ranked = sortBikes(bikes, 'recommended');
  if (!city) return ranked.slice(0, limit);
  const local = ranked.filter((bike) => bike.area.city === city);
  const others = ranked.filter((bike) => bike.area.city !== city);
  return [...local, ...others].slice(0, limit);
}

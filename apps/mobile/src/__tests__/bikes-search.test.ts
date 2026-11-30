import { fetchBikes, fetchCatalog } from '@/features/bikes/api';
import {
  featuredBikes,
  matchesQuery,
  popularBikes,
  recentlyAddedBikes,
  recommendedBikes,
  searchBikes,
  sortBikes,
} from '@/features/bikes/search';
import type { Bike, BikeCategory } from '@/types/bike';

let bikes: Bike[];
let categories: BikeCategory[];

beforeAll(async () => {
  bikes = await fetchBikes();
  categories = (await fetchCatalog()).categories;
});

const names = (list: Bike[]) => list.map((bike) => `${bike.model.brand} ${bike.model.name}`);

describe('matchesQuery', () => {
  const find = (name: string) => bikes.find((bike) => bike.model.name === name)!;

  it('matches model, brand, category and location', () => {
    const r15 = find('R15 V4');
    expect(matchesQuery(r15, 'r15', categories)).toBe(true);
    expect(matchesQuery(r15, 'yamaha', categories)).toBe(true);
    expect(matchesQuery(r15, 'sports', categories)).toBe(true);
    expect(matchesQuery(r15, 'banani', categories)).toBe(true);
    expect(matchesQuery(r15, 'dhaka', categories)).toBe(true);
  });

  it('ignores spaces, dashes and case', () => {
    const r15 = find('R15 V4');
    expect(matchesQuery(r15, 'R15V4', categories)).toBe(true);
    expect(matchesQuery(find('GSX-R150'), 'gsxr', categories)).toBe(true);
  });

  it('matches the start of words, not the middle', () => {
    const honda = find('Hornet 2.0');
    expect(matchesQuery(honda, 'hon', categories)).toBe(true);
    expect(matchesQuery(honda, 'on', categories)).toBe(false);
    expect(matchesQuery(find('R15 V4'), 'yam', categories)).toBe(true);
  });

  it('requires every word to match', () => {
    const r15 = find('R15 V4');
    expect(matchesQuery(r15, 'yamaha banani', categories)).toBe(true);
    expect(matchesQuery(r15, 'yamaha mirpur', categories)).toBe(false);
  });

  it('empty query matches everything', () => {
    expect(bikes.every((bike) => matchesQuery(bike, '  ', categories))).toBe(true);
  });
});

describe('searchBikes', () => {
  it('filters by category', () => {
    const results = searchBikes(bikes, { category: 'adventure' }, categories);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((bike) => bike.model.category === 'adventure')).toBe(true);
  });

  it('filters by model', () => {
    const results = searchBikes(bikes, { modelIds: ['yamaha-r15-v4'] }, categories);
    expect(names(results)).toEqual(['Yamaha R15 V4']);
  });

  it('filters by area', () => {
    const results = searchBikes(bikes, { areaId: 'dhaka-gulshan' }, categories);
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((bike) => bike.area.id === 'dhaka-gulshan')).toBe(true);
  });

  it('combines filters', () => {
    const results = searchBikes(bikes, { query: 'yamaha', category: 'naked' }, categories);
    expect(results.every((bike) => bike.model.brand === 'Yamaha' && bike.model.category === 'naked')).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns nothing for an unknown model', () => {
    expect(searchBikes(bikes, { query: 'ducati panigale' }, categories)).toEqual([]);
  });
});

describe('sortBikes', () => {
  it('sorts by daily price both ways', () => {
    const low = sortBikes(bikes, 'price_low').map((bike) => bike.pricing.day);
    expect(low).toEqual([...low].sort((a, b) => a - b));
    const high = sortBikes(bikes, 'price_high').map((bike) => bike.pricing.day);
    expect(high).toEqual([...high].sort((a, b) => b - a));
  });

  it('newest first', () => {
    const dates = sortBikes(bikes, 'newest').map((bike) => bike.listedAt);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('recommended puts unavailable bikes last', () => {
    const sorted = sortBikes(bikes, 'recommended');
    const firstUnavailable = sorted.findIndex((bike) => bike.availability !== 'available');
    expect(sorted.slice(firstUnavailable).every((bike) => bike.availability !== 'available')).toBe(true);
  });

  it('does not mutate the input', () => {
    const before = bikes.map((bike) => bike.id);
    sortBikes(bikes, 'price_low');
    expect(bikes.map((bike) => bike.id)).toEqual(before);
  });
});

describe('home sections', () => {
  it('featured only includes featured bikes', () => {
    expect(featuredBikes(bikes).every((bike) => bike.isFeatured)).toBe(true);
  });

  it('popular is ordered by review count', () => {
    const counts = popularBikes(bikes).map((bike) => bike.reviewCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('recently added respects the limit', () => {
    expect(recentlyAddedBikes(bikes, 3)).toHaveLength(3);
  });

  it('recommended shows bikes in the chosen city first', () => {
    const list = recommendedBikes(bikes, 'Chattogram', 6);
    const firstOther = list.findIndex((bike) => bike.area.city !== 'Chattogram');
    expect(list.slice(0, firstOther).every((bike) => bike.area.city === 'Chattogram')).toBe(true);
    expect(list[0]?.area.city).toBe('Chattogram');
  });
});

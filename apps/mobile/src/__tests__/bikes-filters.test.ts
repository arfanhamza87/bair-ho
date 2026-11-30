import { fetchBikes, fetchCatalog, type Catalog } from '@/features/bikes/api';
import { activeFilterChips } from '@/features/bikes/filter-chips';
import {
  countActiveFilters,
  inEngineBand,
  matchesQuery,
  searchBikes,
  sortBikes,
  type BikeFilters,
} from '@/features/bikes/search';
import type { Bike } from '@/types/bike';

let bikes: Bike[];
let catalog: Catalog;

beforeAll(async () => {
  bikes = await fetchBikes();
  catalog = await fetchCatalog();
});

const search = (filters: BikeFilters) => searchBikes(bikes, filters, catalog.categories);

describe('search finds the models from the brief', () => {
  it.each([
    ['R15', ['R15 V3', 'R15 V4']],
    ['Gixxer', ['Gixxer', 'Gixxer SF']],
    ['NX200', ['NX200']],
    ['V-Strom', ['V-Strom SX']],
    ['vstrom', ['V-Strom SX']],
    ['hornet', ['Hornet 2.0']],
  ])('"%s"', (query, expected) => {
    const names = search({ query }).map((bike) => bike.model.name);
    for (const name of expected) expect(names).toContain(name);
    expect(names.every((name) => matchesQuery(bikes.find((b) => b.model.name === name)!, query, catalog.categories))).toBe(true);
  });
});

describe('filters', () => {
  it('brand (multi-select)', () => {
    const results = search({ brands: ['Honda', 'Bajaj'] });
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((bike) => ['Honda', 'Bajaj'].includes(bike.model.brand))).toBe(true);
  });

  it('model (multi-select)', () => {
    const results = search({ modelIds: ['honda-nx200', 'suzuki-v-strom-sx'] });
    expect(results.map((bike) => bike.model.id).sort()).toEqual(['honda-nx200', 'suzuki-v-strom-sx']);
  });

  it('engine capacity bands', () => {
    expect(inEngineBand(150, 'upto150')).toBe(true);
    expect(inEngineBand(155, 'upto150')).toBe(false);
    expect(inEngineBand(184, '151to200')).toBe(true);
    expect(inEngineBand(249, '201plus')).toBe(true);
    expect(search({ engine: '201plus' }).every((bike) => bike.model.engineCc > 200)).toBe(true);
  });

  it('price range uses the chosen rental period', () => {
    const daily = search({ period: 'day', minPrice: 1000, maxPrice: 1500 });
    expect(daily.length).toBeGreaterThan(0);
    expect(daily.every((bike) => bike.pricing.day >= 1000 && bike.pricing.day <= 1500)).toBe(true);

    const hourly = search({ period: 'hour', maxPrice: 200 });
    expect(hourly.every((bike) => bike.pricing.hour <= 200)).toBe(true);
    expect(hourly.length).toBeGreaterThan(0);

    const monthly = search({ period: 'month', minPrice: 40000 });
    expect(monthly.every((bike) => bike.pricing.month >= 40000)).toBe(true);
  });

  it('availability', () => {
    const results = search({ availableOnly: true });
    expect(results.every((bike) => bike.availability === 'available')).toBe(true);
    expect(results.length).toBeLessThan(bikes.length);
  });

  it('location', () => {
    expect(search({ areaId: 'ctg-agrabad' }).every((bike) => bike.area.id === 'ctg-agrabad')).toBe(true);
  });

  it('counts active filters, ignoring search text, sort and period', () => {
    expect(countActiveFilters({ query: 'r15', sort: 'rating', period: 'month' })).toBe(0);
    expect(
      countActiveFilters({ category: 'sport', brands: ['Yamaha'], minPrice: 100, availableOnly: true, areaId: 'x' }),
    ).toBe(5);
  });
});

describe('sorting', () => {
  it('highest rated first, ties broken by review count', () => {
    const sorted = sortBikes(bikes, 'rating');
    for (let i = 1; i < sorted.length; i += 1) {
      const prev = sorted[i - 1]!;
      const cur = sorted[i]!;
      expect(prev.rating > cur.rating || (prev.rating === cur.rating && prev.reviewCount >= cur.reviewCount)).toBe(true);
    }
  });

  it('price sort follows the rental period', () => {
    const hourly = sortBikes(bikes, 'price_low', 'hour').map((bike) => bike.pricing.hour);
    expect(hourly).toEqual([...hourly].sort((a, b) => a - b));
    const monthly = sortBikes(bikes, 'price_high', 'month').map((bike) => bike.pricing.month);
    expect(monthly).toEqual([...monthly].sort((a, b) => b - a));
  });
});

describe('activeFilterChips', () => {
  it('creates one removable chip per filter', () => {
    const filters: BikeFilters = {
      brands: ['Yamaha', 'Suzuki'],
      modelIds: ['honda-nx200'],
      engine: '151to200',
      minPrice: 1000,
      maxPrice: 2000,
      period: 'day',
      availableOnly: true,
    };
    const chips = activeFilterChips(filters, catalog);
    expect(chips.map((chip) => chip.label)).toEqual([
      'Yamaha',
      'Suzuki',
      'Honda NX200',
      '151–200cc',
      '৳1,000–৳2,000/day',
      'Available now',
    ]);

    const afterRemove = chips[0]!.remove(filters);
    expect(afterRemove.brands).toEqual(['Suzuki']);
    expect(chips[4]!.remove(filters)).toEqual(expect.objectContaining({ minPrice: null, maxPrice: null }));
  });

  it('labels open-ended price ranges', () => {
    expect(activeFilterChips({ maxPrice: 200, period: 'hour' }, catalog)[0]?.label).toBe('Up to ৳200/hour');
    expect(activeFilterChips({ minPrice: 30000, period: 'month' }, catalog)[0]?.label).toBe('From ৳30,000/month');
  });
});

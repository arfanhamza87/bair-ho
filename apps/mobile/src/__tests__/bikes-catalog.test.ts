import { fetchBike, fetchBikes, fetchCatalog } from '@/features/bikes/api';
import { MOCK_LISTINGS } from '@/mock-data/bikes';
import { MOCK_AREAS, MOCK_MODELS } from '@/mock-data/catalog';

describe('sample catalogue', () => {
  it('has the three brief categories, each with models', async () => {
    const { categories, models } = await fetchCatalog();
    expect(categories.map((category) => category.label)).toEqual([
      'Sports',
      'Naked / Street',
      'Adventure / Touring',
    ]);
    for (const category of categories) {
      expect(models.some((model) => model.category === category.id)).toBe(true);
    }
  });

  it('includes every model family from the brief', () => {
    const names = MOCK_MODELS.map((model) => `${model.brand} ${model.name}`);
    const expected = [
      /R15 V3/, /R15 V4/, /GPX/, /GSX-R/, /MT-/,
      /Gixxer$/, /Gixxer SF/, /N160/, /N250/, /X-Blade/, /Hornet 2\.0/, /FZS V2/, /FZS V3/, /FZS V4/,
      /V-Strom/, /NX200/, /KPT/,
    ];
    for (const pattern of expected) {
      expect(names.some((name) => pattern.test(name))).toBe(true);
    }
  });

  it('every listing references a real model and area, with sane prices', () => {
    for (const listing of MOCK_LISTINGS) {
      expect(MOCK_MODELS.some((model) => model.id === listing.modelId)).toBe(true);
      expect(MOCK_AREAS.some((area) => area.id === listing.areaId)).toBe(true);
      expect(listing.pricing.hour).toBeLessThan(listing.pricing.day);
      expect(listing.pricing.day).toBeLessThan(listing.pricing.month);
      expect(listing.rating).toBeGreaterThanOrEqual(0);
      expect(listing.rating).toBeLessThanOrEqual(5);
    }
  });

  it('every photo is freely licensed and fully credited', () => {
    const withPhotos = MOCK_MODELS.filter((model) => model.photos.length > 0);
    expect(withPhotos.length).toBeGreaterThanOrEqual(8);
    for (const photo of withPhotos.flatMap((model) => model.photos)) {
      expect(photo.url).toMatch(/^https:\/\/(thumb|upload)\.wikimedia\.org\//);
      expect(photo.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(photo.license).toMatch(/^CC (BY|BY-SA|0)/);
      expect(photo.licenseUrl).toMatch(/^https:\/\/creativecommons\.org\//);
      expect(photo.author.trim().length).toBeGreaterThan(0);
    }
  });

  it('every spec sheet cites a source and has plausible values', () => {
    for (const model of MOCK_MODELS) {
      expect(model.specs?.source.url).toMatch(/^https:\/\//);
      const specs = model.specs!;
      if (specs.weightKg !== undefined) {
        expect(specs.weightKg).toBeGreaterThan(100);
        expect(specs.weightKg).toBeLessThan(250);
      }
      if (specs.fuelTankL !== undefined) {
        expect(specs.fuelTankL).toBeGreaterThan(5);
        expect(specs.fuelTankL).toBeLessThan(25);
      }
      if (specs.power) expect(specs.power).toMatch(/(PS|bhp|HP) @ [\d,]+ rpm$/);
      if (specs.torque) expect(specs.torque).toMatch(/Nm @ [\d,]+ rpm$/);
    }
  });

  it('listings show their model photo when one exists', async () => {
    const bikes = await fetchBikes();
    const r15 = bikes.find((bike) => bike.model.id === 'yamaha-r15-v4')!;
    expect(r15.imageUrl).toBe(r15.model.photos[0]?.url);
    const n160 = bikes.find((bike) => bike.model.id === 'bajaj-pulsar-n160')!;
    expect(n160.imageUrl).toBeUndefined();
  });

  it('has unique ids', () => {
    const ids = MOCK_LISTINGS.map((listing) => listing.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('joins listings with their model and area', async () => {
    const bikes = await fetchBikes();
    expect(bikes).toHaveLength(MOCK_LISTINGS.length);
    const bike = await fetchBike('bk-001');
    expect(bike?.model.name).toBe('R15 V4');
    expect(bike?.area.name).toBe('Banani');
    expect(await fetchBike('does-not-exist')).toBeNull();
  });
});

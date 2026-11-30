/**
 * Bikes data access. The ONLY module that reads sample data.
 *
 * Today it serves development sample data from src/mock-data. When the bikes
 * tables exist in Supabase, replace these function bodies with queries and set
 * BIKE_DATA_SOURCE to 'database'; screens and hooks stay unchanged.
 */
import { MOCK_LISTINGS, type MockListing } from '@/mock-data/bikes';
import { MOCK_AREAS, MOCK_CATEGORIES, MOCK_MODELS } from '@/mock-data/catalog';
import type { Bike, BikeCategory, BikeModel, ServiceArea } from '@/types/bike';

export const BIKE_DATA_SOURCE: 'sample' | 'database' = 'sample';

export interface Catalog {
  categories: BikeCategory[];
  models: BikeModel[];
  areas: ServiceArea[];
}

function toBike(listing: MockListing): Bike {
  const model = MOCK_MODELS.find((item) => item.id === listing.modelId);
  const area = MOCK_AREAS.find((item) => item.id === listing.areaId);
  if (!model || !area) {
    throw new Error(`Sample listing ${listing.id} references an unknown model or area.`);
  }
  const { modelId: _modelId, areaId: _areaId, ...rest } = listing;
  // Sample listings use their model's reference photo (real listings will have owner photos).
  return { ...rest, model, area, imageUrl: model.photo?.url };
}

export async function fetchCatalog(): Promise<Catalog> {
  return {
    categories: [...MOCK_CATEGORIES],
    models: [...MOCK_MODELS],
    areas: [...MOCK_AREAS],
  };
}

export async function fetchBikes(): Promise<Bike[]> {
  return MOCK_LISTINGS.map(toBike);
}

export async function fetchBike(id: string): Promise<Bike | null> {
  const listing = MOCK_LISTINGS.find((item) => item.id === id);
  return listing ? toBike(listing) : null;
}

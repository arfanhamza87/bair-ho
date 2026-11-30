import { formatBDT } from '@bairho/shared';

import type { Catalog } from './api';
import { ENGINE_BANDS, RENTAL_PERIODS, type BikeFilters } from './search';

export interface ActiveFilterChip {
  key: string;
  label: string;
  /** Returns the filters with this one removed. */
  remove: (filters: BikeFilters) => BikeFilters;
}

const without = <T,>(list: T[] | undefined, value: T) => (list ?? []).filter((item) => item !== value);

/**
 * One removable chip per active filter, in a stable order. Area is handled by the
 * caller (it lives in the shared location setting), so it is not included here.
 */
export function activeFilterChips(filters: BikeFilters, catalog: Catalog | undefined): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.category) {
    const label = catalog?.categories.find((item) => item.id === filters.category)?.label ?? filters.category;
    chips.push({
      key: 'category',
      label,
      remove: (current) => ({ ...current, category: null, modelIds: [] }),
    });
  }
  for (const brand of filters.brands ?? []) {
    chips.push({
      key: `brand:${brand}`,
      label: brand,
      remove: (current) => ({ ...current, brands: without(current.brands, brand) }),
    });
  }
  for (const modelId of filters.modelIds ?? []) {
    const model = catalog?.models.find((item) => item.id === modelId);
    chips.push({
      key: `model:${modelId}`,
      label: model ? `${model.brand} ${model.name}` : modelId,
      remove: (current) => ({ ...current, modelIds: without(current.modelIds, modelId) }),
    });
  }
  if (filters.engine) {
    chips.push({
      key: 'engine',
      label: ENGINE_BANDS.find((band) => band.id === filters.engine)?.label ?? filters.engine,
      remove: (current) => ({ ...current, engine: null }),
    });
  }
  if (filters.minPrice != null || filters.maxPrice != null) {
    const unit = RENTAL_PERIODS.find((period) => period.id === (filters.period ?? 'day'))?.id ?? 'day';
    const min = filters.minPrice != null ? formatBDT(filters.minPrice) : null;
    const max = filters.maxPrice != null ? formatBDT(filters.maxPrice) : null;
    const range = min && max ? `${min}–${max}` : min ? `From ${min}` : `Up to ${max}`;
    chips.push({
      key: 'price',
      label: `${range}/${unit}`,
      remove: (current) => ({ ...current, minPrice: null, maxPrice: null }),
    });
  }
  if (filters.availableOnly) {
    chips.push({
      key: 'available',
      label: 'Available now',
      remove: (current) => ({ ...current, availableOnly: false }),
    });
  }
  return chips;
}

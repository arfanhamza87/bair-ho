import { router } from 'expo-router';

import type { BikeCategoryId } from '@/types/bike';

import type { BikeSort } from './search';

export interface ExploreParams {
  q?: string;
  category?: BikeCategoryId;
  model?: string;
  sort?: BikeSort;
  /** '1' = focus the search field on arrival. */
  focus?: '1';
}

/** Opens the Explore tab with the given search/filters. */
export function openExplore(params: ExploreParams = {}) {
  router.navigate({ pathname: '/explore', params: { ...params } });
}

export function openBike(id: string) {
  router.push({ pathname: '/bike/[id]', params: { id } });
}

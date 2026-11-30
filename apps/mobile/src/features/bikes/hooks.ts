import { useQuery } from '@tanstack/react-query';

import { fetchBike, fetchBikeReviews, fetchBikes, fetchCatalog, fetchRentalSettings } from './api';

export const bikeKeys = {
  catalog: ['catalog'] as const,
  settings: ['rental-settings'] as const,
  all: ['bikes'] as const,
  detail: (id: string) => ['bikes', id] as const,
  reviews: (id: string) => ['bikes', id, 'reviews'] as const,
};

export function useCatalog() {
  return useQuery({ queryKey: bikeKeys.catalog, queryFn: fetchCatalog, staleTime: Infinity });
}

export function useRentalSettings() {
  return useQuery({ queryKey: bikeKeys.settings, queryFn: fetchRentalSettings, staleTime: Infinity });
}

export function useBikes() {
  return useQuery({ queryKey: bikeKeys.all, queryFn: fetchBikes });
}

export function useBike(id: string | undefined) {
  return useQuery({
    queryKey: bikeKeys.detail(id ?? ''),
    queryFn: () => fetchBike(id!),
    enabled: Boolean(id),
  });
}

export function useBikeReviews(id: string | undefined) {
  return useQuery({
    queryKey: bikeKeys.reviews(id ?? ''),
    queryFn: () => fetchBikeReviews(id!),
    enabled: Boolean(id),
  });
}

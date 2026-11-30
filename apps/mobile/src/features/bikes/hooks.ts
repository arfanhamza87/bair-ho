import { useQuery } from '@tanstack/react-query';

import { fetchBike, fetchBikes, fetchCatalog } from './api';

export const bikeKeys = {
  catalog: ['catalog'] as const,
  all: ['bikes'] as const,
  detail: (id: string) => ['bikes', id] as const,
};

export function useCatalog() {
  return useQuery({ queryKey: bikeKeys.catalog, queryFn: fetchCatalog, staleTime: Infinity });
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

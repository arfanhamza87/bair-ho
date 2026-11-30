/**
 * Helmet stock access. The ONLY module that reads helmet sample data; swap the
 * body for a Supabase query when helmet inventory exists in the database.
 */
import { useQuery } from '@tanstack/react-query';

import { MOCK_HELMETS } from '@/mock-data/helmets';
import type { Helmet } from '@/types/helmet';

export async function fetchHelmets(): Promise<Helmet[]> {
  return MOCK_HELMETS.map((helmet) => ({ ...helmet, stock: { ...helmet.stock } }));
}

export function useHelmets() {
  return useQuery({ queryKey: ['helmets'], queryFn: fetchHelmets, staleTime: Infinity });
}

import { useLocalSearchParams } from 'expo-router';

import { ExploreScreen } from '@/features/bikes/components/ExploreScreen';
import type { ExploreParams } from '@/features/bikes/navigation';

export default function ExploreRoute() {
  const params = useLocalSearchParams<Record<keyof ExploreParams, string>>();
  const initial: ExploreParams = {
    q: params.q || undefined,
    category: (params.category as ExploreParams['category']) || undefined,
    model: params.model || undefined,
    sort: (params.sort as ExploreParams['sort']) || undefined,
    focus: params.focus === '1' ? '1' : undefined,
  };
  // New params from Home (category, quick search…) start a fresh search.
  const key = [initial.q, initial.category, initial.model, initial.sort, initial.focus].join('|');
  return <ExploreScreen key={key} initial={initial} />;
}

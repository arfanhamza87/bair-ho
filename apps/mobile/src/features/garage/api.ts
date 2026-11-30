/**
 * The ONLY module that reads sample owner-dashboard data. Replace with Supabase
 * queries (the owner's bikes and booking requests) when the backend exists.
 */
import { MOCK_GARAGE_BIKES, MOCK_GARAGE_REQUESTS, type SampleGarageBike, type SampleRequestSpec } from '@/mock-data/garage';

export function fetchSampleGarage(): { bikes: readonly SampleGarageBike[]; requests: readonly SampleRequestSpec[] } {
  return { bikes: MOCK_GARAGE_BIKES, requests: MOCK_GARAGE_REQUESTS };
}

/**
 * Combines several React Query results into one loading / error / retry state, so
 * screens can show the same skeleton and "Try again" message everywhere.
 *
 * Uses `isLoading` (not `isPending`): a query that is disabled because it is still
 * waiting for an id (e.g. useBike(undefined)) must not count as loading forever.
 */
export interface QueryLike {
  isLoading: boolean;
  isError: boolean;
  refetch: () => unknown;
}

export interface CombinedQueryState {
  loading: boolean;
  error: boolean;
  /** Refetches only the queries that failed. */
  retry: () => void;
}

export function combineQueries(...queries: QueryLike[]): CombinedQueryState {
  return {
    loading: queries.some((query) => query.isLoading),
    error: queries.some((query) => query.isError),
    retry: () => {
      for (const query of queries) if (query.isError) query.refetch();
    },
  };
}

import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toiletApi, type ToiletSearch } from './api';
import type { ToiletRequest } from './types';

/** Every toilet query starts with this, so one change can refresh them all. */
const TOILETS = 'toilets';

/** Waits while `search` is null, which means that there is no place to search yet. */
export function useToiletSearch(search: ToiletSearch | null) {
  return useQuery({
    queryKey: [TOILETS, 'search', search],
    queryFn: search ? () => toiletApi.search(search) : skipToken,
    // Keeps the old results on screen while new ones load, but never those of another place.
    placeholderData: (previous, previousQuery) => {
      const previousSearch = previousQuery?.queryKey[2] as ToiletSearch | null | undefined;
      return search && previousSearch?.center === search.center ? previous : undefined;
    },
  });
}

export function useToilet(id: string) {
  return useQuery({ queryKey: [TOILETS, 'detail', id], queryFn: () => toiletApi.get(id) });
}

export function useMyToilets(isEnabled: boolean) {
  return useQuery({ queryKey: [TOILETS, 'mine'], queryFn: toiletApi.mine, enabled: isEnabled });
}

export function useRatings(id: string) {
  return useQuery({ queryKey: [TOILETS, 'ratings', id], queryFn: () => toiletApi.ratings(id) });
}

/** Marks everything about toilets as out of date. */
export function useRefreshToilets() {
  const client = useQueryClient();
  return () => client.invalidateQueries({ queryKey: [TOILETS] });
}

/** Creates a listing, or edits one when given its id. */
export function useSaveToilet(id?: string) {
  const refresh = useRefreshToilets();
  return useMutation({
    mutationFn: (toilet: ToiletRequest) => (id ? toiletApi.resubmit(id, toilet) : toiletApi.submit(toilet)),
    onSuccess: refresh,
  });
}

export function useRateToilet(id: string) {
  const refresh = useRefreshToilets();
  return useMutation({
    mutationFn: (rating: { stars: number; comment: string }) => toiletApi.rate(id, rating),
    onSuccess: refresh,
  });
}

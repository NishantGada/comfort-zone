import { useQuery } from '@tanstack/react-query';

import { useDebouncedValue } from '@/lib/useDebouncedValue';

import { placeApi, type Place } from './api';

/** With fewer letters than this, almost anything would match. */
const MIN_LENGTH = 3;

export const canSuggestPlaces = (text: string) => text.trim().length >= MIN_LENGTH;
const ONE_HOUR_MS = 60 * 60 * 1000;

export type PlaceSuggestionsState = {
  /** Undefined until there is an answer for the current text. */
  places: Place[] | undefined;
  error: Error | null;
  isLoading: boolean;
  retry: () => void;
};

/** Suggests places while someone types, once they pause. */
export function usePlaceSuggestions(text: string): PlaceSuggestionsState {
  const typed = text.trim();
  const settled = useDebouncedValue(typed, 400);
  const isLongEnough = canSuggestPlaces(typed);

  const { data, error, refetch } = useQuery({
    queryKey: ['places', settled],
    queryFn: () => placeApi.find(settled),
    enabled: canSuggestPlaces(settled),
    staleTime: ONE_HOUR_MS,
  });

  // Until the typing has settled, the answer we have belongs to older text.
  const isCurrent = settled === typed;
  return {
    places: isLongEnough && isCurrent ? data : undefined,
    error: isLongEnough && isCurrent ? error : null,
    isLoading: isLongEnough && (!isCurrent || (!data && !error)),
    retry: () => void refetch(),
  };
}

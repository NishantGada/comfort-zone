import { useQuery } from '@tanstack/react-query';

import { useDebouncedValue } from '@/lib/useDebouncedValue';

import { placeApi } from './api';

const MIN_LENGTH = 3;
const ONE_HOUR_MS = 60 * 60 * 1000;

/** Suggests places while someone types, once they pause. */
export function usePlaceSuggestions(text: string) {
  const typed = text.trim();
  const settled = useDebouncedValue(typed, 400);
  const isLongEnough = typed.length >= MIN_LENGTH;

  const { data, error } = useQuery({
    queryKey: ['places', settled],
    queryFn: () => placeApi.find(settled),
    enabled: settled.length >= MIN_LENGTH,
    staleTime: ONE_HOUR_MS,
  });

  // Until the typing has settled, the answer we have belongs to older text.
  const isCurrent = settled === typed;
  return {
    places: isLongEnough && isCurrent ? data : undefined,
    error: isLongEnough && isCurrent ? error : null,
    isLoading: isLongEnough && (!isCurrent || (!data && !error)),
  };
}

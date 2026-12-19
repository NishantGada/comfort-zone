import type { UseQueryResult } from '@tanstack/react-query';

import { Text } from '@/components/Text';

import type { ToiletSummary } from './types';

type Props = {
  query: UseQueryResult<ToiletSummary[]>;
  /** False while a selected toilet is at the top instead of the closest one. */
  isSorted?: boolean;
};

/** How many toilets were found. Says nothing until that is known, or when there are none. */
export function ResultCount({ query, isSorted = true }: Props) {
  const count = query.isPlaceholderData ? undefined : query.data?.length;
  if (query.isPlaceholderData) {
    return (
      <Text variant="caption" color="textMuted">
        Looking…
      </Text>
    );
  }
  if (!count) return null;
  return (
    <Text variant="caption" color="textMuted">
      {count === 1 ? '1 toilet' : `${count} toilets${isSorted ? ', closest first' : ''}`}
    </Text>
  );
}

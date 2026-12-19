import type { UseQueryResult } from '@tanstack/react-query';

import { Text } from '@/components/Text';

import type { ToiletSummary } from './types';

/** How many toilets were found. Says nothing until that is known, or when there are none. */
export function ResultCount({ query }: { query: UseQueryResult<ToiletSummary[]> }) {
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
      {count === 1 ? '1 toilet' : `${count} toilets, closest first`}
    </Text>
  );
}

import type { UseQueryResult } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { messageOf } from '@/lib/apiClient';
import { spacing } from '@/theme';

import { ToiletCard } from './ToiletCard';
import type { ToiletSummary } from './types';

type Props = {
  query: UseQueryResult<ToiletSummary[]>;
  emptyTitle: string;
  emptyMessage: string;
  showsStatus?: boolean;
};

/** A list of toilets, including what to show while loading, on errors and when empty. */
export function ToiletResults({ query, emptyTitle, emptyMessage, showsStatus }: Props) {
  const retry = () => void query.refetch();

  // Tabs stay open in the background, so catch up when someone comes back to one.
  const latestQuery = useRef(query);
  useEffect(() => {
    latestQuery.current = query;
  });
  useFocusEffect(
    useCallback(() => {
      const { data, isStale, refetch } = latestQuery.current;
      if (data && isStale) void refetch();
    }, []),
  );

  if (query.isPending) {
    return <Loading />;
  }
  if (query.isError && !query.data) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Couldn't load toilets"
        message={messageOf(query.error)}
        action={{ label: 'Try again', onPress: retry }}
      />
    );
  }
  return (
    <FlatList
      data={query.data}
      keyExtractor={(toilet) => toilet.id}
      renderItem={({ item }) => <ToiletCard toilet={item} showsStatus={showsStatus} />}
      ListEmptyComponent={<EmptyState icon="search-outline" title={emptyTitle} message={emptyMessage} />}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      refreshing={query.isRefetching}
      onRefresh={retry}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md },
});

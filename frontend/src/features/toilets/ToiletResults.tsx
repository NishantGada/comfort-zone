import type { UseQueryResult } from '@tanstack/react-query';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactElement } from 'react';
import { FlatList, Platform, StyleSheet, View } from 'react-native';

import { Loading } from '@/components/Loading';
import { EmptyState } from '@/components/Message';
import { HEADER_OVERLAP } from '@/components/ScreenHeader';
import { messageOf } from '@/lib/apiClient';
import { useKeyboardHeight } from '@/lib/useKeyboardHeight';
import { spacing } from '@/theme';

import { ToiletCard } from './ToiletCard';
import type { ToiletSummary } from './types';

type Props = {
  query: UseQueryResult<ToiletSummary[]>;
  /** Scrolls together with the list. */
  top?: ReactElement;
  /** Comes after the last toilet. */
  bottom?: ReactElement;
  /** Shown when there are no toilets. */
  empty: ReactElement;
  showsStatus?: boolean;
  /** This toilet is moved to the top and outlined. */
  selectedId?: string | null;
  /** The list returns to the top whenever this changes. */
  scrollKey?: string;
};

const PADDING_TOP = HEADER_OVERLAP + spacing.lg;
/** Used until a card has been measured. */
const TYPICAL_CARD_HEIGHT = 110;

/** The scrolling part of a tab that lists toilets. Goes directly below a ScreenHeader. */
export function ToiletResults({ query, top, bottom, empty, showsStatus, selectedId = null, scrollKey }: Props) {
  const list = useRef<FlatList<ToiletSummary>>(null);
  // Only true after a pull. Showing the spinner for other refreshes would push the list down.
  const [isPulling, setIsPulling] = useState(false);

  const pullToRefresh = async () => {
    setIsPulling(true);
    await query.refetch();
    setIsPulling(false);
  };

  useEffect(() => {
    list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [scrollKey]);

  // The selected card comes first, but on a small phone that can still be below the edge of the screen.
  const listHeight = useRef(0);
  const topHeight = useRef(0);
  const cardHeights = useRef<Record<string, number>>({});
  useEffect(() => {
    if (selectedId === null) return;
    const cardHeight = cardHeights.current[selectedId] ?? TYPICAL_CARD_HEIGHT;
    const cardBottom = PADDING_TOP + topHeight.current + spacing.md + cardHeight + spacing.md;
    list.current?.scrollToOffset({ offset: Math.max(0, cardBottom - listHeight.current), animated: true });
  }, [selectedId]);

  // iPhones make room for the keyboard by themselves.
  const keyboardHeight = useKeyboardHeight();
  const keyboardSpace = Platform.OS === 'ios' ? 0 : keyboardHeight;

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

  const toilets = query.data ?? [];
  const selected = toilets.find((toilet) => toilet.id === selectedId);
  const ordered = selected ? [selected, ...toilets.filter((toilet) => toilet !== selected)] : toilets;

  return (
    <FlatList
      ref={list}
      data={ordered}
      keyExtractor={(toilet) => toilet.id}
      renderItem={({ item }) => (
        // Faded while these are still the results of the previous search.
        <View
          style={query.isPlaceholderData && styles.outdated}
          onLayout={({ nativeEvent }) => {
            cardHeights.current[item.id] = nativeEvent.layout.height;
          }}>
          <ToiletCard
            toilet={item}
            showsStatus={showsStatus}
            isSelected={item.id === selectedId}
            refreshKey={query.dataUpdatedAt}
          />
        </View>
      )}
      onLayout={({ nativeEvent }) => {
        listHeight.current = nativeEvent.layout.height;
      }}
      ListHeaderComponent={
        top && (
          <View
            onLayout={({ nativeEvent }) => {
              topHeight.current = nativeEvent.layout.height;
            }}>
            {top}
          </View>
        )
      }
      ListFooterComponent={bottom}
      ListEmptyComponent={<NoToilets query={query} empty={empty} />}
      contentContainerStyle={[styles.content, { paddingBottom: spacing.lg + keyboardSpace }]}
      // Android would otherwise rebuild the map each time it scrolls out of view.
      removeClippedSubviews={false}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets
      refreshing={isPulling}
      onRefresh={() => void pullToRefresh()}
      progressViewOffset={HEADER_OVERLAP}
    />
  );
}

function NoToilets({ query, empty }: Pick<Props, 'query' | 'empty'>) {
  if (query.isError) {
    return (
      <EmptyState
        icon="cloud-offline-outline"
        title="Couldn't load toilets"
        message={messageOf(query.error)}
        action={{ label: 'Try again', onPress: () => void query.refetch() }}
      />
    );
  }
  return query.isPending || query.isPlaceholderData ? <Loading /> : empty;
}

const styles = StyleSheet.create({
  content: { paddingTop: PADDING_TOP, paddingHorizontal: spacing.lg, gap: spacing.md },
  outdated: { opacity: 0.5 },
});

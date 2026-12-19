import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/Message';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { usePendingToilets } from '@/features/verification/queries';
import { theme } from '@/theme';

/** Only company accounts can open this tab. */
export default function ReviewScreen() {
  const query = usePendingToilets();
  return (
    <View style={styles.screen}>
      <ScreenHeader
        icon="checkmark-done"
        title="To review"
        subtitle={query.data?.length ? `${query.data.length} waiting, oldest first` : undefined}
      />
      <ToiletResults
        query={query}
        empty={
          <EmptyState icon="checkmark-done-outline" title="All done" message="There is nothing waiting to be checked." />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
});

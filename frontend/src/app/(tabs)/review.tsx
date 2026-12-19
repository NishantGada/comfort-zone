import { StyleSheet, View } from 'react-native';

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
      <ToiletResults query={query} emptyTitle="All done" emptyMessage="There is nothing waiting to be checked." />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
});

import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { usePendingToilets } from '@/features/verification/queries';
import { spacing, theme } from '@/theme';

/** Only company accounts can open this tab. */
export default function ReviewScreen() {
  const query = usePendingToilets();
  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Text variant="title">To review</Text>
        <Text color="textMuted">Oldest first. Open one to approve it or send it back.</Text>
      </View>
      <ToiletResults query={query} emptyTitle="All done" emptyMessage="There is nothing waiting to be checked." />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, gap: spacing.xs },
});

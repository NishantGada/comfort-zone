import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing, theme } from '@/theme';

export function Loading() {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={theme.colors.primary} accessibilityLabel="Loading" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xxl, alignItems: 'center' },
});

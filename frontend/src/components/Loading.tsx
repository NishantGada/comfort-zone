import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { spacing, theme } from '@/theme';

import { Text } from './Text';

export function Loading({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={theme.colors.primary} accessibilityLabel={message ?? 'Loading'} />
      {message ? <Text color="textMuted">{message}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.xxl, gap: spacing.md, alignItems: 'center' },
});

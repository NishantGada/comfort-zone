import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { radius, spacing, theme } from '@/theme';

/** Sits at the top of the map, where it is small enough to leave the pins visible. */
export function SearchHereButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={spacing.sm}
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed && styles.pressed]}>
      <Icon name="refresh" size={14} color="primary" />
      <Text variant="caption" color="primary" style={styles.label}>
        Search this area
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    top: spacing.sm,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: 32,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  label: { fontWeight: '600' },
});

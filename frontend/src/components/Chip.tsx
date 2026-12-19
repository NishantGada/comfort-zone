import { Pressable, StyleSheet } from 'react-native';

import { radius, spacing, theme } from '@/theme';

import { Text } from './Text';

type Props = {
  label: string;
  isSelected: boolean;
  onPress: () => void;
  /** Use `radio` when only one chip in the group can be selected. */
  role?: 'radio' | 'checkbox';
};

export function Chip({ label, isSelected, onPress, role = 'checkbox' }: Props) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ checked: isSelected }}
      hitSlop={spacing.xs}
      onPress={onPress}
      style={[styles.chip, isSelected && styles.selected]}>
      <Text variant="caption" color={isSelected ? 'onPrimary' : 'text'} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  selected: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  label: { fontWeight: '500' },
});

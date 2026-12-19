import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius, spacing, theme, typography, TOUCH_SIZE } from '@/theme';

import { Text } from './Text';

type Props = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
};

export function TextField({ label, error, multiline, ...rest }: Props) {
  return (
    <View style={styles.field}>
      <Text variant="label">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        multiline={multiline}
        maxFontSizeMultiplier={1.6}
        style={[styles.input, multiline && styles.multiline, error && styles.invalid]}
        {...rest}
      />
      {error && (
        <Text variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: spacing.xs },
  input: {
    minHeight: TOUCH_SIZE + spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: radius.sm,
    backgroundColor: theme.colors.surface,
    color: theme.colors.text,
    fontSize: typography.body.fontSize,
  },
  // Long text scrolls inside the field instead of pushing buttons off the screen.
  multiline: { minHeight: 96, maxHeight: 140, textAlignVertical: 'top' },
  invalid: { borderColor: theme.colors.danger },
});

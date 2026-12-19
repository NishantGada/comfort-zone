import { ActivityIndicator, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius, spacing, theme, typography, TOUCH_SIZE } from '@/theme';

import { Icon } from './Icon';

type Props = Omit<TextInputProps, 'style'> & {
  /** Read out by screen readers, since the field has no visible label. */
  label: string;
  isBusy?: boolean;
};

export function SearchField({ label, isBusy = false, ...rest }: Props) {
  return (
    <View style={styles.field}>
      <Icon name="search-outline" size={18} color="textMuted" />
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        maxFontSizeMultiplier={1.4}
        autoCorrect={false}
        clearButtonMode="while-editing"
        style={styles.input}
        {...rest}
      />
      {isBusy && <ActivityIndicator size="small" color={theme.colors.primary} accessibilityLabel="Searching" />}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: theme.colors.surface,
  },
  input: {
    flex: 1,
    minHeight: TOUCH_SIZE + spacing.xs,
    color: theme.colors.text,
    fontSize: typography.body.fontSize,
  },
});

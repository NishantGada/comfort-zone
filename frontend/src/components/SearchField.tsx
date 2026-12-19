import { ActivityIndicator, Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { radius, spacing, theme, typography, TOUCH_SIZE } from '@/theme';

import { Icon } from './Icon';

type Props = Omit<TextInputProps, 'style' | 'value' | 'onChangeText'> & {
  value: string;
  onChangeText: (text: string) => void;
  /** Read out by screen readers, since the field has no visible label. */
  label: string;
  isBusy?: boolean;
};

export function SearchField({ label, value, onChangeText, isBusy = false, ...rest }: Props) {
  return (
    <View style={styles.field}>
      <Icon name="search-outline" size={18} color="textMuted" />
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={theme.colors.textMuted}
        returnKeyType="search"
        maxFontSizeMultiplier={1.4}
        autoCorrect={false}
        value={value}
        onChangeText={onChangeText}
        style={styles.input}
        {...rest}
      />
      {isBusy && <ActivityIndicator size="small" color={theme.colors.primary} accessibilityLabel="Searching" />}
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear"
          onPress={() => onChangeText('')}
          style={styles.clear}>
          <Icon name="close-circle" size={18} color="textMuted" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    borderRadius: radius.md,
    backgroundColor: theme.colors.surface,
  },
  clear: { width: TOUCH_SIZE, height: TOUCH_SIZE, alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    paddingRight: spacing.xs,
    minHeight: TOUCH_SIZE + spacing.xs,
    color: theme.colors.text,
    fontSize: typography.body.fontSize,
  },
});

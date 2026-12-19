import { ActivityIndicator, Pressable, StyleSheet } from 'react-native';

import { radius, spacing, theme, TOUCH_SIZE, type ThemeColorName } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'danger' | 'plain';

const VARIANTS: Record<Variant, { background?: ThemeColorName; text: ThemeColorName }> = {
  primary: { background: 'primary', text: 'onPrimary' },
  secondary: { background: 'primarySoft', text: 'primary' },
  danger: { background: 'dangerSoft', text: 'danger' },
  plain: { text: 'primary' },
};

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  isLoading?: boolean;
  isDisabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', icon, isLoading = false, isDisabled = false }: Props) {
  const { background, text } = VARIANTS[variant];
  const isInactive = isDisabled || isLoading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: isInactive, busy: isLoading }}
      disabled={isInactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        background && { backgroundColor: theme.colors[background] },
        (pressed || isInactive) && styles.faded,
      ]}>
      {isLoading && <ActivityIndicator size="small" color={theme.colors[text]} />}
      {!isLoading && icon && <Icon name={icon} size={18} color={text} />}
      <Text variant="label" color={text}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: TOUCH_SIZE + spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
  },
  faded: { opacity: 0.6 },
});

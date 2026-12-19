import { Pressable, StyleSheet } from 'react-native';

import { spacing, type ThemeColorName } from '@/theme';

import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  color?: ThemeColorName;
  isDisabled?: boolean;
};

/** A button that looks like text. The area that can be tapped is larger than the words. */
export function TextLink({ label, onPress, color = 'primary', isDisabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={spacing.sm}
      onPress={onPress}
      style={({ pressed }) => [styles.link, (pressed || isDisabled) && styles.faded]}>
      <Text variant="label" color={color}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { alignSelf: 'flex-start', minHeight: 32, justifyContent: 'center' },
  faded: { opacity: 0.6 },
});

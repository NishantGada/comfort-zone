import { StyleSheet, View } from 'react-native';

import { spacing } from '@/theme';

import { Chip } from './Chip';
import { Text } from './Text';

export type Choice<T> = { value: T; label: string };

type Props<T> = {
  label: string;
  hint?: string;
  choices: readonly Choice<T>[];
  value: T | null;
  onChange: (value: T | null) => void;
  /** Lets people tap the selected answer again to clear it. */
  isOptional?: boolean;
  error?: string;
};

/** A question with one answer. */
export function ChoiceGroup<T extends string | number | boolean>({
  label,
  hint,
  choices,
  value,
  onChange,
  isOptional = false,
  error,
}: Props<T>) {
  return (
    <View style={styles.group}>
      <Text variant="label">{label}</Text>
      {hint && (
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      )}
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {choices.map((choice) => {
          const isSelected = choice.value === value;
          return (
            <Chip
              key={String(choice.value)}
              role="radio"
              label={choice.label}
              isSelected={isSelected}
              onPress={() => onChange(isSelected && isOptional ? null : choice.value)}
            />
          );
        })}
      </View>
      {error && (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.xs },
});

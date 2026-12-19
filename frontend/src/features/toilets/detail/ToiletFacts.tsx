import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, theme } from '@/theme';

import { FEATURE_LABELS, guardedLabel, HYGIENE_LABELS, paidLabel, SIZE_LABELS } from '../labels';
import type { Feature, ToiletDetails } from '../types';

const yesOrNo = (answer: boolean) => (answer ? 'Yes' : 'No');

/** Lists what is known. Questions nobody answered are left out. */
function factsAbout(details: ToiletDetails): { label: string; value: string }[] {
  const facts: { label: string; value: string | null }[] = [
    { label: 'Hygiene', value: HYGIENE_LABELS[details.hygiene] },
    { label: 'Attendant or security', value: guardedLabel(details.guarded) },
    {
      label: 'Cost',
      value: details.paid === null ? null : [paidLabel(details.paid), details.feeNote].filter(Boolean).join(', '),
    },
    { label: 'Size', value: details.size && SIZE_LABELS[details.size] },
    { label: 'Opening hours', value: details.openingHours },
    {
      label: 'Clean enough for women',
      value: details.womenSafeHygiene === null ? null : yesOrNo(details.womenSafeHygiene),
    },
    {
      label: 'Area feels safe for women',
      value: details.womenSafeLocality === null ? null : yesOrNo(details.womenSafeLocality),
    },
  ];
  return facts.filter((fact): fact is { label: string; value: string } => Boolean(fact.value));
}

export function ToiletFacts({ details, features }: { details: ToiletDetails; features: Feature[] }) {
  return (
    <View style={styles.container}>
      <View style={styles.table}>
        {factsAbout(details).map(({ label, value }, index) => (
          <View key={label} style={[styles.row, index > 0 && styles.divider]}>
            <Text color="textMuted" style={styles.label}>
              {label}
            </Text>
            <Text style={styles.value}>{value}</Text>
          </View>
        ))}
      </View>
      {features.length > 0 && (
        <View style={styles.features}>
          <Text variant="label">What it has</Text>
          <Text>{features.map((feature) => FEATURE_LABELS[feature]).sort().join(', ')}</Text>
        </View>
      )}
      {details.description && <Text>{details.description}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  table: {
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.lg, paddingVertical: spacing.md },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
  label: { flexShrink: 1 },
  value: { flexShrink: 1, textAlign: 'right', fontWeight: '500' },
  features: { gap: spacing.xs },
});

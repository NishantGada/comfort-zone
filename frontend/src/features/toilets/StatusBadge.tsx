import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { radius, spacing, theme, type ThemeColorName } from '@/theme';

import { STATUS_LABELS } from './labels';
import type { ToiletStatus } from './types';

const COLORS: Record<ToiletStatus, { background: ThemeColorName; text: ThemeColorName }> = {
  PENDING: { background: 'warningSoft', text: 'warning' },
  APPROVED: { background: 'successSoft', text: 'success' },
  REJECTED: { background: 'dangerSoft', text: 'danger' },
};

export function StatusBadge({ status }: { status: ToiletStatus }) {
  const { background, text } = COLORS[status];
  return (
    <View style={[styles.badge, { backgroundColor: theme.colors[background] }]}>
      <Text variant="caption" color={text} style={styles.label}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.sm },
  label: { fontWeight: '600' },
});

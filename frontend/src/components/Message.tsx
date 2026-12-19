import { StyleSheet, View } from 'react-native';

import { radius, spacing, theme, type ThemeColorName } from '@/theme';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

type Action = { label: string; onPress: () => void };

type EmptyStateProps = { icon: IconName; title: string; message: string; action?: Action };

/** Fills a screen or list that has nothing to show yet. */
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Icon name={icon} size={32} color="textMuted" />
      <Text variant="heading" style={styles.centered}>
        {title}
      </Text>
      <Text color="textMuted" style={styles.centered}>
        {message}
      </Text>
      {action && <Button variant="secondary" label={action.label} onPress={action.onPress} />}
    </View>
  );
}

type Tone = 'success' | 'warning' | 'danger';

const TONES: Record<Tone, { background: ThemeColorName; text: ThemeColorName }> = {
  success: { background: 'successSoft', text: 'success' },
  warning: { background: 'warningSoft', text: 'warning' },
  danger: { background: 'dangerSoft', text: 'danger' },
};

type NoticeProps = { tone: Tone; message: string; action?: Action };

/** A short message inside a screen. */
export function Notice({ tone, message, action }: NoticeProps) {
  const { background, text } = TONES[tone];
  return (
    <View style={[styles.notice, { backgroundColor: theme.colors[background] }]} accessibilityLiveRegion="polite">
      <Text variant="caption" color={text}>
        {message}
      </Text>
      {action && (
        <Text variant="caption" color={text} accessibilityRole="button" onPress={action.onPress} style={styles.link}>
          {action.label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: spacing.sm, padding: spacing.xxl },
  centered: { textAlign: 'center' },
  notice: { gap: spacing.xs, padding: spacing.md, borderRadius: radius.sm },
  link: { fontWeight: '600', textDecorationLine: 'underline', paddingVertical: spacing.xs },
});

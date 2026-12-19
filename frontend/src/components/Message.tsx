import { useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, StyleSheet, View } from 'react-native';

import { radius, spacing, theme, type ThemeColorName } from '@/theme';

import { Button } from './Button';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';
import { TextLink } from './TextLink';

type Action = { label: string; onPress: () => void };

type EmptyStateProps = { icon: IconName; title: string; message: string; action?: Action };

/** Fills a screen or list that has nothing to show yet. */
export function EmptyState({ icon, title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.empty}>
      <Icon name={icon} size={28} color="textMuted" />
      <Text variant="heading" style={styles.centered}>
        {title}
      </Text>
      <Text color="textMuted" style={styles.centered}>
        {message}
      </Text>
      {action && (
        <View style={styles.action}>
          <Button variant="secondary" label={action.label} onPress={action.onPress} />
        </View>
      )}
    </View>
  );
}

type Tone = 'success' | 'warning' | 'danger';

const TONES: Record<Tone, { background: ThemeColorName; text: ThemeColorName }> = {
  success: { background: 'successSoft', text: 'success' },
  warning: { background: 'warningSoft', text: 'warning' },
  danger: { background: 'dangerSoft', text: 'danger' },
};

type NoticeProps = { tone: Tone; message: string; action?: Action; onDismiss?: () => void };

/** A short message inside a screen. */
export function Notice({ tone, message, action, onDismiss }: NoticeProps) {
  const { background, text } = TONES[tone];

  // Android reads out live regions by itself; iPhones have to be told.
  useEffect(() => {
    if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(message);
  }, [message]);

  return (
    <View style={[styles.notice, { backgroundColor: theme.colors[background] }]} accessibilityLiveRegion="polite">
      <View style={styles.words}>
        <Text variant="caption" color={text}>
          {message}
        </Text>
        {action && <TextLink label={action.label} color={text} onPress={action.onPress} />}
      </View>
      {onDismiss && (
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss" hitSlop={spacing.md} onPress={onDismiss}>
          <Icon name="close" size={18} color={text} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: 'center', gap: spacing.xs, paddingHorizontal: spacing.xl, paddingVertical: spacing.lg },
  centered: { textAlign: 'center' },
  action: { marginTop: spacing.sm },
  notice: { flexDirection: 'row', gap: spacing.md, padding: spacing.md, borderRadius: radius.sm },
  words: { flex: 1 },
});

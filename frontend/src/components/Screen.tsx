import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing, theme } from '@/theme';

import { Text } from './Text';

type Props = {
  children: ReactNode;
  /** Shown at the top. Leave out on screens that have a navigation header. */
  title?: string;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
};

/** A scrolling page with the standard margins. */
export function Screen({ children, title, footer }: Props) {
  // The tab bar or navigation header already keeps clear of the other edge.
  const edges: Edge[] = title ? ['top'] : ['bottom'];
  return (
    <SafeAreaView style={styles.fill} edges={edges}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {title && <Text variant="title">{title}</Text>}
          {children}
        </ScrollView>
        {footer && <View style={styles.footer}>{footer}</View>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing.lg, gap: spacing.xl, paddingBottom: spacing.xxl },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
});

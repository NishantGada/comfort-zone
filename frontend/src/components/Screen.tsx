import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing, theme } from '@/theme';

type Props = {
  children: ReactNode;
  /** Stays at the top. Leave out on screens that have a navigation header. */
  header?: ReactNode;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
};

/** A scrolling page with the standard margins. */
export function Screen({ children, header, footer }: Props) {
  // Screens with a header are tabs, where the tab bar already keeps clear of the bottom edge.
  const edges: Edge[] = header ? [] : ['bottom'];
  return (
    <SafeAreaView style={styles.fill} edges={edges}>
      {header}
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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

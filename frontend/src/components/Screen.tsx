import { useHeaderHeight } from 'expo-router/react-navigation';
import type { ReactNode, Ref } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useIsKeyboardOpen } from '@/lib/useIsKeyboardOpen';
import { spacing, theme } from '@/theme';

import { HEADER_OVERLAP } from './ScreenHeader';

type Props = {
  children: ReactNode;
  /** Stays at the top. Leave out on screens that have a navigation header. */
  header?: ReactNode;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
  /** Gives long forms more room. Don't use it when the footer itself has a text field. */
  hidesFooterWhileTyping?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
};

/** A scrolling page with the standard margins, which keeps its content clear of the keyboard. */
export function Screen({ children, header, footer, hidesFooterWhileTyping = false, scrollRef }: Props) {
  const insets = useSafeAreaInsets();
  const navigationHeaderHeight = useHeaderHeight();
  const isKeyboardOpen = useIsKeyboardOpen();

  // Tabs have their own header, and their tab bar already keeps clear of the bottom edge.
  const isTab = header !== undefined;
  const bottomInset = isTab || isKeyboardOpen ? 0 : insets.bottom;
  const showsFooter = footer !== undefined && !(hidesFooterWhileTyping && isKeyboardOpen);

  return (
    <View style={styles.fill}>
      {header}
      <KeyboardAvoidingView
        style={styles.fill}
        behavior="padding"
        // The navigation header sits outside this view, so its height has to be added.
        keyboardVerticalOffset={isTab ? 0 : navigationHeaderHeight}>
        <ScrollView
          ref={scrollRef}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          contentContainerStyle={[
            styles.content,
            isTab && styles.belowHeader,
            { paddingBottom: spacing.xxl + (showsFooter ? 0 : bottomInset) },
          ]}>
          {children}
        </ScrollView>
        {showsFooter && <View style={[styles.footer, { paddingBottom: spacing.lg + bottomInset }]}>{footer}</View>}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: spacing.lg, gap: spacing.xl },
  belowHeader: { paddingTop: HEADER_OVERLAP + spacing.lg },
  footer: {
    padding: spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
  },
});

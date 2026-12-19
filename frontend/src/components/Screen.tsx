import { useHeaderHeight } from 'expo-router/react-navigation';
import type { ReactNode, Ref } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardHeight } from '@/lib/useKeyboardHeight';
import { spacing, theme } from '@/theme';

import { HEADER_OVERLAP } from './ScreenHeader';

type Props = {
  children: ReactNode;
  /** Stays at the top. Leave out on screens that have a navigation header. */
  header?: ReactNode;
  /** Stays visible below the scrolling content. */
  footer?: ReactNode;
  /** Set this when the footer contains a text field, which then has to stay above the keyboard. */
  footerHasField?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
};

/** A scrolling page with the standard margins, which keeps its content clear of the keyboard. */
export function Screen({ children, header, footer, footerHasField = false, scrollRef }: Props) {
  const insets = useSafeAreaInsets();
  const navigationHeaderHeight = useHeaderHeight();
  const isKeyboardOpen = useKeyboardHeight() > 0;

  // Tabs have their own header, and their tab bar already keeps clear of the bottom edge.
  const isTab = header !== undefined;
  const bottomInset = isTab || isKeyboardOpen ? 0 : insets.bottom;

  // On iPhones the scroll view makes room for the keyboard and scrolls to the field being edited.
  // Where it can't, the whole page shrinks instead. Doing both would leave a gap.
  const isIos = Platform.OS === 'ios';
  const shrinksPage = !isIos || footerHasField;
  // When the page shrinks, a footer without a field would only take space from the form.
  const showsFooter = footer !== undefined && (isIos || footerHasField || !isKeyboardOpen);

  return (
    <View style={styles.fill}>
      {header}
      <KeyboardAvoidingView
        style={styles.fill}
        behavior="padding"
        enabled={shrinksPage}
        // The navigation header sits outside this view, so its height has to be added.
        keyboardVerticalOffset={isTab ? 0 : navigationHeaderHeight}>
        <ScrollView
          ref={scrollRef}
          automaticallyAdjustKeyboardInsets={!shrinksPage}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={isIos ? 'interactive' : 'on-drag'}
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

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, theme } from '@/theme';

import type { IconName } from './Icon';
import { Text } from './Text';
import { TileMotif } from './TileMotif';

/** Titles longer than this use smaller type, so that names of any length can be shown in full. */
const LONG_TITLE = 18;

/** How far the header's rounded corners reach over the content below it. */
export const HEADER_OVERLAP = radius.lg;

type Props = {
  title: string;
  subtitle?: string;
  icon: IconName;
  /** Controls that belong to the header, such as a search field. Keep them one line tall. */
  children?: ReactNode;
};

/**
 * The coloured band at the top of every tab. It also fills the space behind the status bar.
 * It stays on screen, so anything that can grow long belongs in the scrolling content instead.
 */
export function ScreenHeader({ title, subtitle, icon, children }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + spacing.sm }]}>
      <View style={styles.row}>
        <View style={styles.words}>
          <Text variant={title.length > LONG_TITLE ? 'titleSmall' : 'title'}>{title}</Text>
          {subtitle ? (
            <Text variant="caption" color="textMuted">
              {subtitle}
            </Text>
          ) : null}
        </View>
        <TileMotif icon={icon} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    // Content scrolls underneath the rounded corners.
    zIndex: 1,
    marginBottom: -HEADER_OVERLAP,
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
    backgroundColor: theme.colors.primarySoft,
    // Keeps the tiles that run off the right edge inside the band.
    overflow: 'hidden',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginRight: -spacing.lg - spacing.sm },
  words: { flex: 1, gap: 2 },
});

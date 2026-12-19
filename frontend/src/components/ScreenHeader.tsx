import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, spacing, theme } from '@/theme';

import type { IconName } from './Icon';
import { Text } from './Text';
import { TileMotif } from './TileMotif';

/** Titles longer than this use smaller type, so that names of any length can be shown in full. */
const LONG_TITLE = 24;

type Props = {
  title: string;
  subtitle?: string;
  icon: IconName;
  /** Controls that belong to the header, such as a search field. */
  children?: ReactNode;
};

/** The coloured band at the top of every tab. It also fills the space behind the status bar. */
export function ScreenHeader({ title, subtitle, icon, children }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: top + spacing.md }]}>
      <View style={styles.row}>
        <View style={styles.words}>
          <Text variant={title.length > LONG_TITLE ? 'titleSmall' : 'title'}>{title}</Text>
          {/* Phones crash on a bare empty string, so `&&` alone is not safe here. */}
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
  words: { flex: 1, gap: spacing.xs },
});

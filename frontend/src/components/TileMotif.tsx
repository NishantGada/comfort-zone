import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { theme } from '@/theme';

import { Icon, type IconName } from './Icon';

const TILE_SIZE = 26;
const GAP = 4;
/** With larger text than this, the words need the space more than the decoration does. */
const MAX_TEXT_SCALE = 1.3;

/** How strongly each tile is coloured, from 0 to 1. The icon sits on the tile marked `icon`. */
const ROWS = [
  [0, 0.08, 0.16, 0.1],
  [0.06, 'icon', 0.1, 0.2],
] as const;

/** A small patch of bathroom tiles that decorates a header. */
export function TileMotif({ icon }: { icon: IconName }) {
  const { fontScale } = useWindowDimensions();
  if (fontScale > MAX_TEXT_SCALE) return null;

  return (
    <View
      style={styles.motif}
      accessible={false}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants">
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((tile, index) =>
            tile === 'icon' ? (
              <View key={index} style={styles.tile}>
                <Icon name={icon} size={16} color="onPrimary" />
              </View>
            ) : (
              <View key={index} style={[styles.tile, { opacity: tile }]} />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  motif: { gap: GAP },
  row: { flexDirection: 'row', gap: GAP },
  tile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.primary,
  },
});

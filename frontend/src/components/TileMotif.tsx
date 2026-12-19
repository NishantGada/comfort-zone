import { StyleSheet, View } from 'react-native';

import { theme } from '@/theme';

import { Icon, type IconName } from './Icon';

const TILE_SIZE = 30;
const GAP = 4;

/** How strongly each tile is coloured, from 0 to 1. The icon sits on the tile marked `icon`. */
const ROWS = [
  [0, 0.08, 0.16, 0.1],
  [0.06, 'icon', 0.1, 0.2],
  [0, 0.12, 0.06, 0.14],
] as const;

/** A small patch of bathroom tiles that decorates a header. */
export function TileMotif({ icon }: { icon: IconName }) {
  return (
    <View style={styles.motif} accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden>
      {ROWS.map((row, rowIndex) => (
        <View key={rowIndex} style={styles.row}>
          {row.map((tile, index) =>
            tile === 'icon' ? (
              <View key={index} style={[styles.tile, styles.solid]}>
                <Icon name={icon} size={18} color="onPrimary" />
              </View>
            ) : (
              <View key={index} style={[styles.tile, styles.solid, { opacity: tile }]} />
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
  tile: { width: TILE_SIZE, height: TILE_SIZE, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  solid: { backgroundColor: theme.colors.primary },
});

import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { radius, spacing, theme, TOUCH_SIZE } from '@/theme';

import type { Place } from './api';
import { useMoveToPlace } from './useMoveToPlace';

type Props = {
  places: Place[];
  /** Runs after the search area has moved to the chosen place. */
  onChosen: () => void;
};

/** Places to look around. Tapping one moves the search area there. */
export function PlaceSuggestions({ places, onChosen }: Props) {
  const moveToPlace = useMoveToPlace();
  return (
    <View style={styles.list}>
      {places.map((place, index) => (
        <Pressable
          key={`${place.latitude},${place.longitude},${place.name}`}
          accessibilityRole="button"
          accessibilityLabel={`${place.name}, ${place.detail}`}
          onPress={() => {
            moveToPlace(place);
            onChosen();
          }}
          style={({ pressed }) => [styles.place, index > 0 && styles.divider, pressed && styles.pressed]}>
          <Icon name="location-outline" size={18} color="primary" />
          <View style={styles.words}>
            <Text variant="label" numberOfLines={1}>
              {place.name}
            </Text>
            <Text variant="caption" color="textMuted" numberOfLines={1}>
              {place.detail}
            </Text>
          </View>
        </Pressable>
      ))}
      {/* OpenStreetMap's licence asks for this credit wherever its data is shown. */}
      <Text variant="caption" color="textMuted" style={styles.credit}>
        Places © OpenStreetMap contributors
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: theme.colors.surface },
  place: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: TOUCH_SIZE,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.colors.border },
  pressed: { backgroundColor: theme.colors.surfaceMuted },
  words: { flex: 1 },
  credit: { paddingHorizontal: spacing.md, paddingBottom: spacing.sm, fontSize: 11 },
});

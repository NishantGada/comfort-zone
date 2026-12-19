import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Loading } from '@/components/Loading';
import { Notice } from '@/components/Message';
import { Text } from '@/components/Text';
import { messageOf } from '@/lib/apiClient';
import { radius, spacing, theme, TOUCH_SIZE } from '@/theme';

import type { Place } from './api';
import type { PlaceSuggestionsState } from './usePlaceSuggestions';

type Props = {
  suggestions: PlaceSuggestionsState;
  onChoose: (place: Place) => void;
  limit?: number;
  /** Shows only matches. Use this where places are a side note to something else. */
  isQuiet?: boolean;
};

/** Places that match what someone is typing. */
export function PlaceSuggestions({ suggestions, onChoose, limit, isQuiet = false }: Props) {
  const { places, error, isLoading, retry } = suggestions;

  if (places && places.length > 0) {
    return (
      <View style={styles.list}>
        {places.slice(0, limit).map((place, index) => (
          <Pressable
            key={`${place.latitude},${place.longitude},${place.name}`}
            accessibilityRole="button"
            accessibilityLabel={`Look near ${place.name}, ${place.detail}`}
            onPress={() => onChoose(place)}
            style={({ pressed }) => [styles.place, index > 0 && styles.divider, pressed && styles.pressed]}>
            <Icon name="location-outline" size={18} color="primary" />
            <View style={styles.words}>
              <Text variant="label">{place.name}</Text>
              <Text variant="caption" color="textMuted">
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
  if (isQuiet) return null;
  if (isLoading) return <Loading />;
  if (error) {
    return <Notice tone="danger" message={messageOf(error)} action={{ label: 'Try again', onPress: retry }} />;
  }
  if (places) return <Notice tone="warning" message="No place matches that. Try adding the city." />;
  return null;
}

const styles = StyleSheet.create({
  list: {
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    backgroundColor: theme.colors.surface,
  },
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

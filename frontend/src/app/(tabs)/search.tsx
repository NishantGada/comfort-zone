import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { Text } from '@/components/Text';
import { LocationNotice } from '@/features/location/LocationNotice';
import { RadiusPicker } from '@/features/location/RadiusPicker';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import { PlaceSuggestions } from '@/features/places/PlaceSuggestions';
import { usePlaceSuggestions } from '@/features/places/usePlaceSuggestions';
import { combineFilters, QUICK_FILTERS, type QuickFilterId } from '@/features/toilets/filters';
import { useToiletSearch } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { spacing, theme } from '@/theme';

/** Keeps room for the toilets that match the text. */
const MAX_PLACES = 2;

export default function SearchScreen() {
  const { center, isAroundMe, radiusKm, isReady, moveToMe } = useSearchArea();
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<QuickFilterId[]>([]);
  const { places } = usePlaceSuggestions(text);
  const settledText = useDebouncedValue(text.trim());
  const query = useToiletSearch(
    { center: center.coordinates, radiusKm, filters: { ...combineFilters(selected), text: settledText } },
    isReady,
  );

  const toggle = (id: QuickFilterId) =>
    setSelected((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  return (
    <View style={styles.screen}>
      <ScreenHeader icon="search" title="Search" subtitle="By name or street, or around a place">
        <SearchField
          label="Toilet name, street or place"
          placeholder="For example, Central Station"
          maxLength={100}
          value={text}
          onChangeText={setText}
        />
        {places && places.length > 0 && (
          <PlaceSuggestions places={places.slice(0, MAX_PLACES)} onChosen={() => setText('')} />
        )}
        <LocationNotice />
      </ScreenHeader>
      <View style={styles.gap} />
      <ChipRow label="Filters">
        {QUICK_FILTERS.map(({ id, label }) => (
          <Chip key={id} label={label} isSelected={selected.includes(id)} onPress={() => toggle(id)} />
        ))}
      </ChipRow>
      <View style={styles.area}>
        <Text variant="label" numberOfLines={1} style={styles.areaName}>
          Within {radiusKm} km of {center.name}
        </Text>
        {!isAroundMe && (
          <Text
            variant="label"
            color="primary"
            accessibilityRole="button"
            numberOfLines={1}
            onPress={() => void moveToMe()}
            style={styles.areaLink}>
            Use my location
          </Text>
        )}
      </View>
      <RadiusPicker />
      <View style={styles.results}>
        <ToiletResults
          query={query}
          emptyTitle="Nothing matches"
          emptyMessage="Try a larger radius or fewer filters."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  gap: { height: spacing.md },
  area: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  areaName: { flexShrink: 1 },
  areaLink: { flexShrink: 0 },
  results: { flex: 1 },
});

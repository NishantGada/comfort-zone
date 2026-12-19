import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { AreaSummary } from '@/features/location/AreaSummary';
import { LocationNotice } from '@/features/location/LocationNotice';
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
  const { center, radiusKm, isReady } = useSearchArea();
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
      <ScreenHeader icon="search" title="Search">
        <SearchField
          label="Toilet name, street or place"
          placeholder="Toilet name, street or place"
          maxLength={100}
          value={text}
          onChangeText={setText}
        />
        {places && places.length > 0 && (
          <PlaceSuggestions places={places.slice(0, MAX_PLACES)} onChosen={() => setText('')} />
        )}
        <AreaSummary />
        <LocationNotice />
      </ScreenHeader>
      <View style={styles.gap} />
      <ChipRow label="Filters">
        {QUICK_FILTERS.map(({ id, label }) => (
          <Chip key={id} label={label} isSelected={selected.includes(id)} onPress={() => toggle(id)} />
        ))}
      </ChipRow>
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
  results: { flex: 1 },
});

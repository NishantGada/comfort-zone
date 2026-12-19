import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { HEADER_OVERLAP, ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { AreaSummary } from '@/features/location/AreaSummary';
import { NoAreaYet } from '@/features/location/NoAreaYet';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import type { Place } from '@/features/places/api';
import { PlaceSuggestions } from '@/features/places/PlaceSuggestions';
import { usePlaceSuggestions } from '@/features/places/usePlaceSuggestions';
import { combineFilters, QUICK_FILTERS, type QuickFilterId } from '@/features/toilets/filters';
import { NoToiletsNearby } from '@/features/toilets/NoToiletsNearby';
import { useToiletSearch } from '@/features/toilets/queries';
import { ResultCount } from '@/features/toilets/ResultCount';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { spacing, theme } from '@/theme';

/** Keeps the toilets that match the text above the keyboard. The Nearby tab offers more places. */
const MAX_PLACES = 1;

export default function SearchScreen() {
  const { center, radiusKm, moveTo } = useSearchArea();
  const [text, setText] = useState('');
  const [selected, setSelected] = useState<QuickFilterId[]>([]);
  const suggestions = usePlaceSuggestions(text);
  const settledText = useDebouncedValue(text.trim());
  const query = useToiletSearch(
    center && { center: center.coordinates, radiusKm, filters: { ...combineFilters(selected), text: settledText } },
  );

  const isTyping = text.trim() !== '';
  const isFiltered = isTyping || selected.length > 0;

  const toggle = (id: QuickFilterId) =>
    setSelected((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  const choosePlace = ({ name, detail, latitude, longitude }: Place) => {
    moveTo({ coordinates: { latitude, longitude }, name, detail });
    setText('');
    Keyboard.dismiss();
  };

  const places = isTyping && (
    <PlaceSuggestions isQuiet={center !== null} limit={MAX_PLACES} suggestions={suggestions} onChoose={choosePlace} />
  );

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
      </ScreenHeader>

      {center ? (
        <ToiletResults
          query={query}
          scrollKey={JSON.stringify([center.coordinates, radiusKm, selected, settledText])}
          top={
            <View style={styles.top}>
              {isTyping ? places : <AreaSummary />}
              <View style={styles.filters}>
                <ChipRow label="Filters">
                  {QUICK_FILTERS.map(({ id, label }) => (
                    <Chip key={id} label={label} isSelected={selected.includes(id)} onPress={() => toggle(id)} />
                  ))}
                </ChipRow>
              </View>
              <ResultCount query={query} />
            </View>
          }
          empty={
            isFiltered ? (
              <NoToiletsNearby title="Nothing matches" hint="Try another word, fewer filters, or look further away." />
            ) : (
              <NoToiletsNearby title="No toilets here yet" hint="Look further away, or add one you know." />
            )
          }
        />
      ) : (
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          {isTyping ? places : <NoAreaYet />}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  page: { padding: spacing.lg, paddingTop: HEADER_OVERLAP + spacing.lg },
  top: { gap: spacing.md },
  // The chips scroll to the screen's edge, so cancel the list's margin.
  filters: { marginHorizontal: -spacing.lg },
});

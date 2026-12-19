import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { ChipRow } from '@/components/ChipRow';
import { HEADER_OVERLAP, ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { TextLink } from '@/components/TextLink';
import { AreaSummary } from '@/features/location/AreaSummary';
import { NoAreaYet } from '@/features/location/NoAreaYet';
import { useSearchArea } from '@/features/location/SearchAreaProvider';
import type { Place } from '@/features/places/api';
import { PlaceSuggestions } from '@/features/places/PlaceSuggestions';
import { canSuggestPlaces, usePlaceSuggestions } from '@/features/places/usePlaceSuggestions';
import { combineFilters, QUICK_FILTERS, type QuickFilterId } from '@/features/toilets/filters';
import { NoToiletsNearby } from '@/features/toilets/NoToiletsNearby';
import { useToiletSearch } from '@/features/toilets/queries';
import { ResultCount } from '@/features/toilets/ResultCount';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { useDebouncedValue } from '@/lib/useDebouncedValue';
import { spacing, theme } from '@/theme';

/** Toilets come first on this tab. Places are offered below them. */
const MAX_PLACES = 3;

export default function SearchScreen() {
  const { center, radiusKm, moveTo } = useSearchArea();
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [selected, setSelected] = useState<QuickFilterId[]>([]);
  const suggestions = usePlaceSuggestions(text);
  const settledText = useDebouncedValue(text.trim());
  const query = useToiletSearch(
    center && { center: center.coordinates, radiusKm, filters: { ...combineFilters(selected), text: settledText } },
  );

  const hasText = text.trim() !== '';

  const toggle = (id: QuickFilterId) =>
    setSelected((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));

  const choosePlace = ({ name, detail, latitude, longitude }: Place) => {
    moveTo({ coordinates: { latitude, longitude }, name, detail });
    setText('');
    Keyboard.dismiss();
  };

  const places = (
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
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
      </ScreenHeader>

      {center ? (
        <ToiletResults
          query={query}
          scrollKey={JSON.stringify([center.coordinates, radiusKm, selected, settledText])}
          top={
            <View style={styles.top}>
              {/* Makes room above the keyboard. It changes only once, not with every letter. */}
              {!isFocused && !hasText && <AreaSummary />}
              <View style={styles.filters}>
                <ChipRow label="Filters">
                  {QUICK_FILTERS.map(({ id, label }) => (
                    <Chip key={id} label={label} isSelected={selected.includes(id)} onPress={() => toggle(id)} />
                  ))}
                </ChipRow>
              </View>
              <View style={styles.summary}>
                <ResultCount query={query} />
                {selected.length > 0 && (
                  <TextLink
                    label={selected.length === 1 ? 'Clear filter' : `Clear ${selected.length} filters`}
                    onPress={() => setSelected([])}
                  />
                )}
              </View>
            </View>
          }
          bottom={hasText ? places : undefined}
          empty={<NoToiletsNearby isFiltered={hasText || selected.length > 0} />}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          {canSuggestPlaces(text) ? places : <NoAreaYet />}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  page: { padding: spacing.lg, paddingTop: HEADER_OVERLAP + spacing.lg },
  top: { gap: spacing.md },
  summary: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
  // The chips scroll to the screen's edge, so cancel the list's margin.
  filters: { marginHorizontal: -spacing.lg },
});

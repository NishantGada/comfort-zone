import { useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { HEADER_OVERLAP, ScreenHeader } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { AreaSummary } from '@/features/location/AreaSummary';
import { distanceKm } from '@/features/location/distance';
import { NoAreaYet } from '@/features/location/NoAreaYet';
import { UNNAMED_AREA, useSearchArea } from '@/features/location/SearchAreaProvider';
import type { Coordinates } from '@/features/location/types';
import { SearchHereButton } from '@/features/map/SearchHereButton';
import { ToiletMap } from '@/features/map/ToiletMap';
import type { Place } from '@/features/places/api';
import { PlaceSuggestions } from '@/features/places/PlaceSuggestions';
import { usePlaceSuggestions } from '@/features/places/usePlaceSuggestions';
import { NoToiletsNearby } from '@/features/toilets/NoToiletsNearby';
import { useToiletSearch } from '@/features/toilets/queries';
import { ResultCount } from '@/features/toilets/ResultCount';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { radius, spacing, theme } from '@/theme';

/** How far the map has to be dragged, as a share of the radius, before offering to search there. */
const DRAGGED_SHARE = 0.3;
const NO_FILTERS = {};

export default function NearbyScreen() {
  const { center, radiusKm, deviceCoordinates, moveTo } = useSearchArea();
  const { height: windowHeight } = useWindowDimensions();
  const [text, setText] = useState('');
  const suggestions = usePlaceSuggestions(text);
  const [draggedTo, setDraggedTo] = useState<Coordinates | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const query = useToiletSearch(center && { center: center.coordinates, radiusKm, filters: NO_FILTERS });

  const choosePlace = ({ name, detail, latitude, longitude }: Place) => {
    moveTo({ coordinates: { latitude, longitude }, name, detail });
    setText('');
    Keyboard.dismiss();
  };

  const chooseFirstPlace = () => {
    const [first] = suggestions.places ?? [];
    if (first) choosePlace(first);
  };

  const searchDraggedArea = () => {
    if (draggedTo) moveTo({ coordinates: draggedTo, name: UNNAMED_AREA });
  };

  const isDraggedAway =
    center !== null && draggedTo !== null && distanceKm(center.coordinates, draggedTo) > radiusKm * DRAGGED_SHARE;
  const pins = (query.data ?? []).map(({ id, name, latitude, longitude }) => ({
    id,
    title: name,
    coordinates: { latitude, longitude },
  }));

  return (
    <View style={styles.screen}>
      <ScreenHeader icon="location" title="Toilets nearby">
        <SearchField
          label="Look near another place"
          placeholder="Look near a place or address"
          maxLength={200}
          value={text}
          onChangeText={setText}
          onSubmitEditing={chooseFirstPlace}
        />
      </ScreenHeader>

      <View style={styles.body}>
        {center ? (
          <ToiletResults
            query={query}
            selectedId={selectedId}
            scrollKey={`${center.coordinates.latitude},${center.coordinates.longitude}`}
            top={
              <View style={styles.top}>
                <AreaSummary />
                <View style={[styles.map, { height: Math.min(300, Math.max(180, windowHeight * 0.29)) }]}>
                  <ToiletMap
                    center={center.coordinates}
                    radiusKm={radiusKm}
                    pins={pins}
                    selectedId={selectedId}
                    showsUser={deviceCoordinates !== null}
                    onSelect={setSelectedId}
                    onDragged={setDraggedTo}
                  />
                  {isDraggedAway && <SearchHereButton onPress={searchDraggedArea} />}
                </View>
                <ResultCount query={query} />
              </View>
            }
            empty={<NoToiletsNearby title="No toilets here yet" hint="Look further away, or add one you know." />}
          />
        ) : (
          <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
            <NoAreaYet />
          </ScrollView>
        )}

        {/* Covers the results rather than replacing them, so the map doesn't have to load again. */}
        {text.trim() !== '' && (
          <ScrollView
            style={[StyleSheet.absoluteFill, styles.suggestions]}
            contentContainerStyle={styles.page}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets>
            <PlaceSuggestions suggestions={suggestions} onChoose={choosePlace} />
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  body: { flex: 1 },
  page: { padding: spacing.lg, paddingTop: HEADER_OVERLAP + spacing.lg },
  suggestions: { backgroundColor: theme.colors.background },
  top: { gap: spacing.md },
  map: { borderRadius: radius.md, overflow: 'hidden', backgroundColor: theme.colors.surfaceMuted },
});

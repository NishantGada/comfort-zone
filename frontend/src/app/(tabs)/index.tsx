import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/Button';
import { ScreenHeader } from '@/components/ScreenHeader';
import { distanceKm } from '@/features/location/distance';
import { LocationNotice } from '@/features/location/LocationNotice';
import { RadiusPicker } from '@/features/location/RadiusPicker';
import { UNNAMED_AREA, useSearchArea } from '@/features/location/SearchAreaProvider';
import type { Coordinates } from '@/features/location/types';
import { ToiletMap } from '@/features/map/ToiletMap';
import { PlaceField } from '@/features/places/PlaceField';
import { countLabel, ratingLabel } from '@/features/toilets/labels';
import { useToiletSearch } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { radius, spacing, theme } from '@/theme';

/** How far the map has to move, as a share of the radius, before offering to search there. */
const MOVED_SHARE = 0.3;
const NO_FILTERS = {};

export default function NearbyScreen() {
  const router = useRouter();
  const { center, isAroundMe, deviceCoordinates, radiusKm, isReady, moveTo } = useSearchArea();
  const { coordinates } = center;
  const [mapMove, setMapMove] = useState<{ from: Coordinates; to: Coordinates } | null>(null);
  // Wait for the phone's location, so the first results are not for the wrong place.
  const query = useToiletSearch({ center: coordinates, radiusKm, filters: NO_FILTERS }, isReady);

  // Ignore moves made around an earlier place, since the map is about to follow the new one.
  const mapCenter = mapMove?.from === coordinates ? mapMove.to : coordinates;
  const hasMapMoved = distanceKm(coordinates, mapCenter) > radiusKm * MOVED_SHARE;
  const pins = (query.data ?? []).map((toilet) => ({
    id: toilet.id,
    coordinates: { latitude: toilet.latitude, longitude: toilet.longitude },
    title: toilet.name,
    subtitle: `Rated ${ratingLabel(toilet.ratingAverage, toilet.ratingCount)}`,
  }));

  const count = query.data && `${countLabel(query.data.length)} within ${radiusKm} km`;

  return (
    <View style={styles.screen}>
      <ScreenHeader
        icon="location"
        title={isAroundMe ? 'Toilets near you' : `Near ${center.name}`}
        subtitle={[center.detail, count].filter(Boolean).join('\n')}>
        <PlaceField />
      </ScreenHeader>
      <View style={styles.controls}>
        <LocationNotice />
      </View>
      <RadiusPicker />
      <View style={styles.map}>
        <ToiletMap
          center={coordinates}
          radiusKm={radiusKm}
          pins={pins}
          showsUser={deviceCoordinates !== null}
          onMoved={(to) => setMapMove({ from: coordinates, to })}
          onOpenPin={(id) => router.push(`/toilet/${id}`)}
        />
        <View style={styles.mapActions}>
          {hasMapMoved && (
            <Button
              label="Search this area"
              onPress={() => moveTo({ coordinates: mapCenter, name: UNNAMED_AREA })}
            />
          )}
        </View>
      </View>
      <View style={styles.results}>
        <ToiletResults
          query={query}
          emptyTitle="No toilets here yet"
          emptyMessage="Try a larger radius, or add one you know about."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  controls: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  map: {
    flex: 2,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: theme.colors.surfaceMuted,
  },
  mapActions: {
    position: 'absolute',
    bottom: spacing.md,
    alignSelf: 'center',
  },
  results: { flex: 3 },
});

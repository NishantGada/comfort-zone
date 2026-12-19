import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Text } from '@/components/Text';
import { distanceKm } from '@/features/location/distance';
import { LocationNotice } from '@/features/location/LocationNotice';
import { RadiusPicker } from '@/features/location/RadiusPicker';
import { UNNAMED_AREA, useSearchArea } from '@/features/location/SearchAreaProvider';
import type { Coordinates } from '@/features/location/types';
import { ToiletMap } from '@/features/map/ToiletMap';
import { ratingLabel } from '@/features/toilets/labels';
import { useToiletSearch } from '@/features/toilets/queries';
import { ToiletResults } from '@/features/toilets/ToiletResults';
import { radius, spacing, theme } from '@/theme';

/** How far the map has to move, as a share of the radius, before offering to search there. */
const MOVED_SHARE = 0.3;
const NO_FILTERS = {};

export default function NearbyScreen() {
  const router = useRouter();
  const { center, centerName, isAroundMe, radiusKm, locationStatus, isReady, moveTo, moveToMe } = useSearchArea();
  const [mapCenter, setMapCenter] = useState<Coordinates>(center);
  // Wait for the phone's location, so the first results are not for the wrong place.
  const query = useToiletSearch({ center, radiusKm, filters: NO_FILTERS }, isReady);

  const hasMapMoved = distanceKm(center, mapCenter) > radiusKm * MOVED_SHARE;
  const pins = (query.data ?? []).map((toilet) => ({
    id: toilet.id,
    coordinates: { latitude: toilet.latitude, longitude: toilet.longitude },
    title: toilet.name,
    subtitle: `Rated ${ratingLabel(toilet.ratingAverage, toilet.ratingCount)}`,
  }));

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <View style={styles.header}>
        <Text variant="title" numberOfLines={1}>
          Toilets near {centerName}
        </Text>
        <LocationNotice />
      </View>
      <RadiusPicker />
      <View style={styles.map}>
        <ToiletMap
          center={center}
          radiusKm={radiusKm}
          pins={pins}
          showsUser={locationStatus === 'found'}
          onMoved={setMapCenter}
          onOpenPin={(id) => router.push(`/toilet/${id}`)}
        />
        <View style={styles.mapActions}>
          {hasMapMoved && <Button label="Search this area" onPress={() => moveTo(mapCenter, UNNAMED_AREA)} />}
          {!isAroundMe && locationStatus === 'found' && (
            <Button icon="locate-outline" label="Back to me" onPress={() => void moveToMe()} />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm, gap: spacing.sm },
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
    flexDirection: 'row',
    gap: spacing.sm,
  },
  results: { flex: 3 },
});

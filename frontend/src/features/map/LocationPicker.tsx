import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView from 'react-native-maps';

import { Icon } from '@/components/Icon';
import { distanceKm } from '@/features/location/distance';
import { radius } from '@/theme';

import { regionAround } from './region';
import type { LocationPickerProps } from './types';

const ZOOM_RADIUS_KM = 0.15;
const ONE_METRE_KM = 0.001;
const PIN_SIZE = 40;

/** The pin stays in the middle and the map moves underneath it, which is easier than dragging a pin. */
export function LocationPicker({ coordinates, onChange }: LocationPickerProps) {
  const map = useRef<MapView>(null);
  const shown = useRef(coordinates);

  // Follow changes made elsewhere, such as "Use my location", but ignore the map's own movement.
  useEffect(() => {
    if (distanceKm(shown.current, coordinates) > ONE_METRE_KM) {
      map.current?.animateToRegion(regionAround(coordinates, ZOOM_RADIUS_KM));
    }
  }, [coordinates]);

  return (
    <View style={styles.frame}>
      <MapView
        ref={map}
        style={StyleSheet.absoluteFill}
        initialRegion={regionAround(coordinates, ZOOM_RADIUS_KM)}
        showsUserLocation
        showsMyLocationButton={false}
        rotateEnabled={false}
        pitchEnabled={false}
        toolbarEnabled={false}
        onRegionChangeComplete={({ latitude, longitude }) => {
          shown.current = { latitude, longitude };
          onChange(shown.current);
        }}
      />
      <View style={styles.pin}>
        <Icon name="location" size={PIN_SIZE} color="primary" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    height: 240,
    borderRadius: radius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Lifted by half its height, so the tip marks the centre. Touches pass through to the map.
  pin: { pointerEvents: 'none', marginBottom: PIN_SIZE },
});

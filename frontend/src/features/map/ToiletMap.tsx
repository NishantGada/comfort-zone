import { useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';

import { theme } from '@/theme';

import { regionAround } from './region';
import type { ToiletMapProps } from './types';

/** Shows toilets around a point. Tap a pin for its name, then the name to open it. */
export function ToiletMap({ center, radiusKm, pins, showsUser, onMoved, onOpenPin }: ToiletMapProps) {
  const map = useRef<MapView>(null);

  useEffect(() => {
    map.current?.animateToRegion(regionAround(center, radiusKm));
  }, [center, radiusKm]);

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      initialRegion={regionAround(center, radiusKm)}
      showsUserLocation={showsUser}
      showsMyLocationButton={false}
      toolbarEnabled={false}
      onRegionChangeComplete={({ latitude, longitude }) => onMoved({ latitude, longitude })}>
      <Circle
        center={center}
        radius={radiusKm * 1000}
        strokeWidth={1}
        strokeColor={theme.colors.primary}
        // The last two digits make the theme colour mostly transparent.
        fillColor={`${theme.colors.primary}14`}
      />
      {pins.map((pin) => (
        <Marker
          key={pin.id}
          coordinate={pin.coordinates}
          title={pin.title}
          description={pin.subtitle}
          pinColor={theme.colors.primary}
          onCalloutPress={() => onOpenPin(pin.id)}
        />
      ))}
    </MapView>
  );
}

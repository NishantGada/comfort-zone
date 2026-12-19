import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';

import { theme } from '@/theme';

import { regionAround } from './region';
import type { ToiletMapProps } from './types';

/** Shows toilets around a point. Tapping a pin selects that toilet. */
export function ToiletMap({ center, radiusKm, pins, selectedId, showsUser, onSelect, onDragged }: ToiletMapProps) {
  const map = useRef<MapView>(null);
  // The map also moves by itself, and iPhones don't say who moved it, so remember real drags.
  const wasDragged = useRef(false);
  const height = useRef(0);

  const showArea = useCallback(
    (durationMs: number) => {
      wasDragged.current = false;
      onDragged(null);
      map.current?.animateToRegion(regionAround(center, radiusKm), durationMs);
    },
    [center, radiusKm, onDragged],
  );

  const isFirstArea = useRef(true);
  useEffect(() => {
    // `initialRegion` already shows the first area.
    if (isFirstArea.current) {
      isFirstArea.current = false;
      return;
    }
    showArea(500);
  }, [showArea]);

  // The area can change on another tab, where this map can't follow it.
  const latestShowArea = useRef(showArea);
  useEffect(() => {
    latestShowArea.current = showArea;
  }, [showArea]);
  useFocusEffect(
    useCallback(() => {
      if (height.current > 0 && !wasDragged.current) latestShowArea.current(0);
    }, []),
  );

  return (
    <MapView
      ref={map}
      style={StyleSheet.absoluteFill}
      initialRegion={regionAround(center, radiusKm)}
      userInterfaceStyle={theme.statusBar === 'dark' ? 'light' : 'dark'}
      showsUserLocation={showsUser}
      showsMyLocationButton={false}
      showsPointsOfInterests={false}
      rotateEnabled={false}
      pitchEnabled={false}
      toolbarEnabled={false}
      moveOnMarkerPress={false}
      onLayout={({ nativeEvent }) => {
        const wasResized = height.current > 0 && height.current !== nativeEvent.layout.height;
        height.current = nativeEvent.layout.height;
        if (wasResized && !wasDragged.current) showArea(0);
      }}
      onPanDrag={() => {
        wasDragged.current = true;
      }}
      onRegionChangeComplete={({ latitude, longitude }) => {
        if (wasDragged.current) onDragged({ latitude, longitude });
      }}>
      <Circle
        center={center}
        radius={radiusKm * 1000}
        strokeWidth={1}
        strokeColor={theme.colors.primary}
        // The last two digits make the theme colour mostly transparent.
        fillColor={`${theme.colors.primary}14`}
      />
      {pins.map((pin) => (
        // No title here: the phone's own pop-up would push this small map around.
        <Marker
          key={pin.id}
          coordinate={pin.coordinates}
          accessibilityLabel={pin.title}
          zIndex={pin.id === selectedId ? 1 : 0}
          pinColor={pin.id === selectedId ? theme.colors.star : theme.colors.primary}
          onPress={() => onSelect(pin.id)}
        />
      ))}
    </MapView>
  );
}

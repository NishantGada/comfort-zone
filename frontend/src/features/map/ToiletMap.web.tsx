import { useEffect, useMemo, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import type { Coordinates } from '@/features/location/types';
import { theme } from '@/theme';

import { regionAround } from './region';
import type { ToiletMapProps } from './types';

/**
 * The map library only supports phones. This stand-in has no streets, but it places the circle and
 * pins like the real map and can be dragged, so layouts can be checked in a browser.
 */
export function ToiletMap({ center, radiusKm, pins, selectedId, onSelect, onDragged }: ToiletMapProps) {
  const [size, setSize] = useState({ width: 1, height: 1 });
  const [shown, setShown] = useState<Coordinates>(center);

  useEffect(() => {
    setShown(center);
    onDragged(null);
  }, [center, radiusKm, onDragged]);

  // Like on phones, the area fits the shorter side and the longer side shows more around it.
  const region = regionAround(center, radiusKm);
  const pointsPerDegree = Math.min(size.height, size.width) / region.latitudeDelta;
  const pointsPerDegreeEast = pointsPerDegree * (region.latitudeDelta / region.longitudeDelta);
  const diameter = pointsPerDegree * ((2 * radiusKm) / 111);

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, { dx, dy }) => Math.hypot(dx, dy) > 6,
        onPanResponderRelease: (_, { dx, dy }) => {
          const moved = {
            latitude: shown.latitude + dy / pointsPerDegree,
            longitude: shown.longitude - dx / pointsPerDegreeEast,
          };
          setShown(moved);
          onDragged(moved);
        },
      }),
    [shown, pointsPerDegree, pointsPerDegreeEast, onDragged],
  );

  const place = ({ latitude, longitude }: Coordinates) => ({
    left: size.width / 2 + (longitude - shown.longitude) * pointsPerDegreeEast,
    top: size.height / 2 - (latitude - shown.latitude) * pointsPerDegree,
  });

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.map]}
      onLayout={({ nativeEvent }) => setSize(nativeEvent.layout)}
      {...pan.panHandlers}>
      <View
        style={[
          styles.circle,
          {
            width: diameter,
            height: diameter,
            borderRadius: diameter / 2,
            transform: [{ translateX: -diameter / 2 }, { translateY: -diameter / 2 }],
          },
          place(center),
        ]}
      />
      {pins.map(({ id, title, coordinates }) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={title}
          onPress={() => onSelect(id)}
          style={[styles.pin, place(coordinates), id === selectedId && styles.selected]}>
          <Icon name="location" size={32} color={id === selectedId ? 'star' : 'primary'} />
        </Pressable>
      ))}
      <Text variant="caption" color="textMuted" style={styles.note}>
        Phones show a real map here
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { backgroundColor: theme.colors.surfaceMuted, overflow: 'hidden' },
  circle: { position: 'absolute', borderWidth: 1, borderColor: theme.colors.primary },
  pin: { position: 'absolute', marginLeft: -16, marginTop: -32 },
  selected: { zIndex: 1 },
  note: { position: 'absolute', left: 8, bottom: 4, fontSize: 11 },
});

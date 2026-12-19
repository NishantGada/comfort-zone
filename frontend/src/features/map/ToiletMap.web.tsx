import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { theme } from '@/theme';

import { regionAround } from './region';
import type { ToiletMapProps } from './types';

/** The map library only supports phones. In a browser, pins are drawn on a plain background. */
export function ToiletMap({ center, radiusKm, pins, onOpenPin }: ToiletMapProps) {
  const region = regionAround(center, radiusKm);
  return (
    <View style={[StyleSheet.absoluteFill, styles.map]}>
      <Text variant="caption" color="textMuted" style={styles.note}>
        Map preview. Open the app on a phone to see the real map.
      </Text>
      {pins.map(({ id, title, coordinates }) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={title}
          onPress={() => onOpenPin(id)}
          style={[
            styles.pin,
            {
              left: `${50 + ((coordinates.longitude - center.longitude) / region.longitudeDelta) * 100}%`,
              top: `${50 - ((coordinates.latitude - center.latitude) / region.latitudeDelta) * 100}%`,
            },
          ]}>
          <Icon name="location" size={28} color="primary" />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { backgroundColor: theme.colors.surfaceMuted, overflow: 'hidden' },
  note: { padding: 8 },
  pin: { position: 'absolute', marginLeft: -14, marginTop: -28 },
});

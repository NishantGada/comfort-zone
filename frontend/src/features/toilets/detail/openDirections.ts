import { Linking, Platform } from 'react-native';

import type { Coordinates } from '@/features/location/types';

/** Opens the phone's map app with a route to the toilet. */
export function openDirections({ latitude, longitude }: Coordinates) {
  const destination = `${latitude},${longitude}`;
  const url =
    Platform.OS === 'ios'
      ? `https://maps.apple.com/?daddr=${destination}`
      : `https://www.google.com/maps/dir/?api=1&destination=${destination}`;
  void Linking.openURL(url);
}

import type { Region } from 'react-native-maps';

import type { Coordinates } from '@/features/location/types';

const KM_PER_DEGREE = 111;
/** Leaves a little space around the search circle. */
const MARGIN = 1.2;

/** The part of the map that fits a circle around `center`. */
export function regionAround(center: Coordinates, radiusKm: number): Region {
  const latitudeDelta = ((2 * radiusKm) / KM_PER_DEGREE) * MARGIN;
  const shrinkTowardsPoles = Math.max(0.05, Math.cos((center.latitude * Math.PI) / 180));
  return { ...center, latitudeDelta, longitudeDelta: latitudeDelta / shrinkTowardsPoles };
}

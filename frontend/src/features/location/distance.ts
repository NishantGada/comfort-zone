import type { Coordinates } from './types';

const EARTH_RADIUS_KM = 6371;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Straight-line distance, accurate enough to tell whether the map has moved. */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const latitude = toRadians(to.latitude - from.latitude);
  const longitude =
    toRadians(to.longitude - from.longitude) * Math.cos(toRadians((from.latitude + to.latitude) / 2));
  return Math.hypot(latitude, longitude) * EARTH_RADIUS_KM;
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 100) * 10} m`;
  }
  return `${km < 10 ? km.toFixed(1) : Math.round(km)} km`;
}

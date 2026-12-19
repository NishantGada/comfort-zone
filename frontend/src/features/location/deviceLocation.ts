import * as Location from 'expo-location';

import type { Coordinates } from './types';

export class LocationDeniedError extends Error {}

/** Asks permission if needed, then returns where the phone is. */
export async function getDeviceCoordinates(precision: 'fast' | 'exact' = 'fast'): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new LocationDeniedError();
  }
  const accuracy = precision === 'exact' ? Location.Accuracy.Highest : Location.Accuracy.Balanced;
  const { coords } = await Location.getCurrentPositionAsync({ accuracy });
  return { latitude: coords.latitude, longitude: coords.longitude };
}

/** Finds a place by name. Returns null if there is no match. */
export async function findPlace(name: string): Promise<Coordinates | null> {
  const [match] = await Location.geocodeAsync(name);
  return match ? { latitude: match.latitude, longitude: match.longitude } : null;
}

/** Describes a place in words. Returns null if the phone can't. */
export async function describePlace(coordinates: Coordinates): Promise<string | null> {
  try {
    const [address] = await Location.reverseGeocodeAsync(coordinates);
    if (!address) return null;
    const street = [address.streetNumber, address.street].filter(Boolean).join(' ') || address.name;
    return [street, address.district, address.city].filter(Boolean).join(', ') || null;
  } catch {
    return null;
  }
}

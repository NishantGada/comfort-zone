import * as Location from 'expo-location';

import type { Coordinates } from './types';

export class LocationDeniedError extends Error {}

const FIVE_MINUTES_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 10_000;

/** Asks permission if needed, then returns where the phone is. */
export async function getDeviceCoordinates(precision: 'fast' | 'exact' = 'fast'): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new LocationDeniedError();
  }
  if (precision === 'fast') {
    const recent = await Location.getLastKnownPositionAsync({ maxAge: FIVE_MINUTES_MS });
    if (recent) return toCoordinates(recent);
  }
  const accuracy = precision === 'exact' ? Location.Accuracy.Highest : Location.Accuracy.Balanced;
  // Indoors, finding the phone can take forever.
  return toCoordinates(await withTimeout(Location.getCurrentPositionAsync({ accuracy })));
}

/** Whether we may use the location, without asking. */
export async function isLocationAllowed(): Promise<boolean> {
  const permission = await Location.getForegroundPermissionsAsync();
  return permission.granted;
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

function toCoordinates({ coords }: Location.LocationObject): Coordinates {
  return { latitude: coords.latitude, longitude: coords.longitude };
}

function withTimeout<T>(task: Promise<T>): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Timed out')), TIMEOUT_MS);
  });
  return Promise.race([task, timeout]);
}

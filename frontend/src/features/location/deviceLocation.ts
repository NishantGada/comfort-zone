import * as Location from 'expo-location';

import type { Coordinates } from './types';

export class LocationDeniedError extends Error {}

/** Good enough to look around, and available at once. */
const RECENT = { maxAge: 60_000, requiredAccuracy: 200 };
/** Good enough to mark an entrance, if the phone can't do better. */
const PRECISE = { maxAge: 60_000, requiredAccuracy: 50 };
const TIMEOUT_MS = { recent: 10_000, fresh: 10_000, exact: 20_000 };

/** `recent` may be up to a minute old, `fresh` is measured now, and `exact` takes longer to be more precise. */
type Precision = keyof typeof TIMEOUT_MS;

/** Asks permission if needed, then returns where the phone is. */
export async function getDeviceCoordinates(precision: Precision = 'recent'): Promise<Coordinates> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) {
    throw new LocationDeniedError();
  }
  if (precision === 'recent') {
    const recent = await Location.getLastKnownPositionAsync(RECENT);
    if (recent) return toCoordinates(recent);
  }
  const accuracy = precision === 'exact' ? Location.Accuracy.High : Location.Accuracy.Balanced;
  try {
    // Indoors, finding the phone can take forever.
    return toCoordinates(await withTimeout(Location.getCurrentPositionAsync({ accuracy }), TIMEOUT_MS[precision]));
  } catch (error) {
    const last = await Location.getLastKnownPositionAsync(PRECISE);
    if (last) return toCoordinates(last);
    throw error;
  }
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

function withTimeout<T>(task: Promise<T>, timeoutMs: number): Promise<T> {
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Timed out')), timeoutMs);
  });
  return Promise.race([task, timeout]);
}

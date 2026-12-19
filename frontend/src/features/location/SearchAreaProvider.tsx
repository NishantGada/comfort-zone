import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_RADIUS_KM, FALLBACK_COORDINATES } from '@/lib/config';

import { getDeviceCoordinates, LocationDeniedError } from './deviceLocation';
import type { Coordinates } from './types';

type LocationStatus = 'locating' | 'found' | 'denied' | 'unavailable';

type SearchArea = {
  center: Coordinates;
  /** What the centre is, e.g. "you" or "Central Station". */
  centerName: string;
  isAroundMe: boolean;
  radiusKm: number;
  locationStatus: LocationStatus;
  /** True once the first attempt to find the phone has finished, whatever the result. */
  isReady: boolean;
  setRadiusKm: (radiusKm: number) => void;
  moveTo: (center: Coordinates, name: string) => void;
  moveToMe: () => Promise<void>;
};

/** Used when the centre is just a spot on the map. */
export const UNNAMED_AREA = 'this area';

type Center = { coordinates: Coordinates; name: string; isMe: boolean };

const SearchAreaContext = createContext<SearchArea | null>(null);

/** The place and radius being searched, shared by the Nearby and Search tabs. */
export function SearchAreaProvider({ children }: { children: ReactNode }) {
  const [center, setCenter] = useState<Center>({ coordinates: FALLBACK_COORDINATES, name: UNNAMED_AREA, isMe: false });
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>('locating');
  const [isReady, setIsReady] = useState(false);

  const moveToMe = useCallback(async () => {
    setLocationStatus('locating');
    try {
      setCenter({ coordinates: await getDeviceCoordinates(), name: 'you', isMe: true });
      setLocationStatus('found');
    } catch (error) {
      setLocationStatus(error instanceof LocationDeniedError ? 'denied' : 'unavailable');
    }
  }, []);

  useEffect(() => {
    void moveToMe().finally(() => setIsReady(true));
  }, [moveToMe]);

  const value = useMemo<SearchArea>(
    () => ({
      center: center.coordinates,
      centerName: center.name,
      isAroundMe: center.isMe,
      radiusKm,
      locationStatus,
      isReady,
      setRadiusKm,
      moveTo: (coordinates, name) => setCenter({ coordinates, name, isMe: false }),
      moveToMe,
    }),
    [center, radiusKm, locationStatus, isReady, moveToMe],
  );

  return <SearchAreaContext value={value}>{children}</SearchAreaContext>;
}

export function useSearchArea(): SearchArea {
  const area = useContext(SearchAreaContext);
  if (!area) {
    throw new Error('useSearchArea must be used inside SearchAreaProvider');
  }
  return area;
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { DEFAULT_RADIUS_KM, FALLBACK_COORDINATES } from '@/lib/config';

import { getDeviceCoordinates, LocationDeniedError } from './deviceLocation';
import type { Coordinates } from './types';

type Center = {
  coordinates: Coordinates;
  /** Completes the phrase "toilets near ...", e.g. "you" or "Central Station". */
  name: string;
  /** Where a named place is, such as its street and city. */
  detail?: string;
  isMe?: boolean;
};

type SearchArea = {
  center: Center;
  isAroundMe: boolean;
  /** Where the phone was last seen, or null if that is unknown. */
  deviceCoordinates: Coordinates | null;
  /** Why the last attempt to look around the phone failed. */
  locationProblem: 'denied' | 'unavailable' | null;
  radiusKm: number;
  /** True once there is a place to search: the phone's location, a chosen place, or the fallback. */
  isReady: boolean;
  setRadiusKm: (radiusKm: number) => void;
  moveTo: (center: Center) => void;
  moveToMe: () => Promise<void>;
};

/** Used when the centre is just a spot on the map. */
export const UNNAMED_AREA = 'this area';

const SearchAreaContext = createContext<SearchArea | null>(null);

/** The place and radius being searched, shared by the Nearby and Search tabs. */
export function SearchAreaProvider({ children }: { children: ReactNode }) {
  const [center, setCenter] = useState<Center>({ coordinates: FALLBACK_COORDINATES, name: UNNAMED_AREA });
  const [deviceCoordinates, setDeviceCoordinates] = useState<Coordinates | null>(null);
  const [locationProblem, setLocationProblem] = useState<SearchArea['locationProblem']>(null);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [isReady, setIsReady] = useState(false);
  // Finding the phone can be slow. If someone picks a place meanwhile, their choice wins.
  const latestMove = useRef(0);

  const moveTo = useCallback((newCenter: Center) => {
    latestMove.current += 1;
    setCenter(newCenter);
    setLocationProblem(null);
    setIsReady(true);
  }, []);

  const moveToMe = useCallback(async () => {
    latestMove.current += 1;
    const thisMove = latestMove.current;
    try {
      const coordinates = await getDeviceCoordinates();
      setDeviceCoordinates(coordinates);
      if (thisMove === latestMove.current) {
        moveTo({ coordinates, name: 'you', isMe: true });
      }
    } catch (error) {
      if (thisMove === latestMove.current) {
        setLocationProblem(error instanceof LocationDeniedError ? 'denied' : 'unavailable');
        setIsReady(true);
      }
    }
  }, [moveTo]);

  useEffect(() => {
    void moveToMe();
  }, [moveToMe]);

  const value = useMemo<SearchArea>(
    () => ({
      center,
      isAroundMe: center.isMe === true,
      deviceCoordinates,
      locationProblem,
      radiusKm,
      isReady,
      setRadiusKm,
      moveTo,
      moveToMe,
    }),
    [center, deviceCoordinates, locationProblem, radiusKm, isReady, moveTo, moveToMe],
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

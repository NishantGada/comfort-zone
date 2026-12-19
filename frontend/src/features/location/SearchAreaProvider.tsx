import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { DEFAULT_RADIUS_KM } from '@/lib/config';

import { getDeviceCoordinates, isLocationAllowed, LocationDeniedError } from './deviceLocation';
import type { Coordinates } from './types';

type Center = {
  coordinates: Coordinates;
  /** Completes the phrase "near ...", e.g. "you" or "Central Station". */
  name: string;
  /** Where a named place is, such as its street and city. */
  detail?: string;
  isMe?: boolean;
};

type SearchArea = {
  /** Null until the phone has been found or someone chooses a place. */
  center: Center | null;
  radiusKm: number;
  /** Where the phone was last seen, or null if that is unknown. */
  deviceCoordinates: Coordinates | null;
  isLocating: boolean;
  /** Why the last attempt to look around the phone failed. */
  locationProblem: 'denied' | 'unavailable' | null;
  setRadiusKm: (radiusKm: number) => void;
  moveTo: (center: Center) => void;
  moveToMe: () => Promise<void>;
  dismissProblem: () => void;
};

/** Used when the centre is just a spot on the map. */
export const UNNAMED_AREA = 'this part of the map';

const SearchAreaContext = createContext<SearchArea | null>(null);

/** The place and radius being searched, shared by the Nearby and Search tabs. */
export function SearchAreaProvider({ children }: { children: ReactNode }) {
  const [center, setCenter] = useState<Center | null>(null);
  const [radiusKm, setRadiusKm] = useState<number>(DEFAULT_RADIUS_KM);
  const [deviceCoordinates, setDeviceCoordinates] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState(true);
  const [locationProblem, setLocationProblem] = useState<SearchArea['locationProblem']>(null);
  // Finding the phone can be slow. If someone picks a place meanwhile, their choice wins.
  const latestMove = useRef(0);

  const moveTo = useCallback((newCenter: Center) => {
    latestMove.current += 1;
    setCenter(newCenter);
    setIsLocating(false);
    setLocationProblem(null);
  }, []);

  const moveToMe = useCallback(async () => {
    latestMove.current += 1;
    const thisMove = latestMove.current;
    setIsLocating(true);
    try {
      const coordinates = await getDeviceCoordinates();
      setDeviceCoordinates(coordinates);
      if (thisMove === latestMove.current) {
        moveTo({ coordinates, name: 'you', isMe: true });
      }
    } catch (error) {
      if (thisMove === latestMove.current) {
        setIsLocating(false);
        setLocationProblem(error instanceof LocationDeniedError ? 'denied' : 'unavailable');
      }
    }
  }, [moveTo]);

  useEffect(() => {
    void moveToMe();
  }, [moveToMe]);

  // Notices when someone has just turned location on in the phone's settings.
  useEffect(() => {
    if (locationProblem !== 'denied') return;
    const subscription = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && (await isLocationAllowed())) void moveToMe();
    });
    return () => subscription.remove();
  }, [locationProblem, moveToMe]);

  const value = useMemo<SearchArea>(
    () => ({
      center,
      radiusKm,
      deviceCoordinates,
      isLocating,
      locationProblem,
      setRadiusKm,
      moveTo,
      moveToMe,
      dismissProblem: () => setLocationProblem(null),
    }),
    [center, radiusKm, deviceCoordinates, isLocating, locationProblem, moveTo, moveToMe],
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

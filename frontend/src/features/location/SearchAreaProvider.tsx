import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { DEFAULT_RADIUS_KM } from '@/lib/config';

import { distanceKm } from './distance';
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

/** Smaller moves than this don't change what is nearby. */
const SAME_PLACE_KM = 0.05;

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
  const latestCenter = useRef(center);

  const moveTo = useCallback((newCenter: Center) => {
    latestMove.current += 1;
    latestCenter.current = newCenter;
    setCenter(newCenter);
    setIsLocating(false);
    setLocationProblem(null);
  }, []);

  const moveToMe = useCallback(async () => {
    latestMove.current += 1;
    const thisMove = latestMove.current;
    setIsLocating(true);
    try {
      const coordinates = await getDeviceCoordinates(latestCenter.current?.isMe ? 'fresh' : 'recent');
      setDeviceCoordinates(coordinates);
      if (thisMove !== latestMove.current) return;
      const { current } = latestCenter;
      if (current?.isMe && distanceKm(current.coordinates, coordinates) < SAME_PLACE_KM) {
        // Still in the same place, so leave the map and the results alone.
        setIsLocating(false);
        setLocationProblem(null);
      } else {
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

  // While the app was closed, someone may have travelled, or turned location on in the settings.
  const followsMe = center?.isMe === true || locationProblem === 'denied';
  useEffect(() => {
    if (!followsMe) return;
    const subscription = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && (await isLocationAllowed())) void moveToMe();
    });
    return () => subscription.remove();
  }, [followsMe, moveToMe]);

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

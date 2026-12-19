import { useEffect, useRef, useState } from 'react';
import { Keyboard, View } from 'react-native';

import { Button } from '@/components/Button';
import { Notice } from '@/components/Message';
import { Section } from '@/components/Section';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { describePlace, getDeviceCoordinates, LocationDeniedError } from '@/features/location/deviceLocation';
import { distanceKm } from '@/features/location/distance';
import type { Coordinates } from '@/features/location/types';
import { LocationPicker } from '@/features/map/LocationPicker';
import { PlaceSuggestions } from '@/features/places/PlaceSuggestions';
import { canSuggestPlaces, usePlaceSuggestions } from '@/features/places/usePlaceSuggestions';
import { openAppSettings } from '@/lib/openAppSettings';
import { useDebouncedValue } from '@/lib/useDebouncedValue';

const NOTICEABLE_MOVE_KM = 0.01;

type Props = {
  /** Null until a starting point is known. */
  coordinates: Coordinates | null;
  address: string;
  error?: string;
  onMove: (coordinates: Coordinates) => void;
  onAddressChange: (address: string) => void;
  /** Called with the search field's distance from the top of this section, to make room below it. */
  onSearchFocus: (offset: number) => void;
};

export function LocationSection({ coordinates, address, error, onMove, onAddressChange, onSearchFocus }: Props) {
  const [placeText, setPlaceText] = useState('');
  const suggestions = usePlaceSuggestions(placeText);
  const [isLocating, setIsLocating] = useState(false);
  const [problem, setProblem] = useState<'denied' | 'unavailable' | null>(null);
  // Stop suggesting once there is an address the user wrote or kept.
  const [isSuggesting, setIsSuggesting] = useState(address === '');
  const settled = useDebouncedValue(coordinates, 800);

  const searchOffset = useRef(0);
  const latestCoordinates = useRef(coordinates);
  useEffect(() => {
    latestCoordinates.current = coordinates;
  }, [coordinates]);

  useEffect(() => {
    if (!isSuggesting || !settled) return;
    let isCurrent = true;
    void describePlace(settled).then((suggestion) => {
      // An empty address is better than that of the previous spot.
      if (isCurrent) onAddressChange(suggestion ?? '');
    });
    return () => {
      isCurrent = false;
    };
    // Only a new place should trigger a suggestion, not a new callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled, isSuggesting]);

  const useMyLocation = async () => {
    const before = latestCoordinates.current;
    setIsLocating(true);
    setProblem(null);
    try {
      const found = await getDeviceCoordinates('exact');
      // If someone moved the map meanwhile, that choice is the newer one. The map also reports
      // tiny moves of its own, which don't count.
      const now = latestCoordinates.current;
      const wasMoved = before && now && distanceKm(before, now) > NOTICEABLE_MOVE_KM;
      if (!wasMoved) onMove(found);
    } catch (failure) {
      setProblem(failure instanceof LocationDeniedError ? 'denied' : 'unavailable');
    } finally {
      setIsLocating(false);
    }
  };

  return (
    <Section title="Where is it?">
      <Button
        variant="secondary"
        icon="locate-outline"
        label="I'm standing at it"
        isLoading={isLocating}
        onPress={() => void useMyLocation()}
      />
      {problem === 'denied' && (
        <Notice
          tone="warning"
          message="Location is off for this app. Turn it on, or search for the place."
          action={{ label: 'Open settings', onPress: openAppSettings }}
        />
      )}
      {problem === 'unavailable' && (
        <Notice tone="warning" message="We couldn't find your location. Search for the place instead." />
      )}
      <View
        onLayout={({ nativeEvent }) => {
          searchOffset.current = nativeEvent.layout.y;
        }}>
        <TextField
          label="Or search for the place"
          placeholder="A street, station or park"
          maxLength={200}
          value={placeText}
          onFocus={() => onSearchFocus(searchOffset.current)}
          onChangeText={(text) => {
            setPlaceText(text);
            setProblem(null);
          }}
        />
      </View>
      {canSuggestPlaces(placeText) && (
        <PlaceSuggestions
          suggestions={suggestions}
          onChoose={({ latitude, longitude }) => {
            onMove({ latitude, longitude });
            setPlaceText('');
            Keyboard.dismiss();
          }}
        />
      )}
      {coordinates && (
        <>
          <LocationPicker coordinates={coordinates} onChange={onMove} />
          <Text variant="caption" color="textMuted">
            Move the map until the pin is on the entrance.
          </Text>
        </>
      )}
      {error && (
        <Text variant="caption" color="danger">
          {error}
        </Text>
      )}
      <TextField
        label="Address or landmark"
        placeholder="For example, next to platform 2"
        maxLength={200}
        value={address}
        onChangeText={(text) => {
          setIsSuggesting(false);
          onAddressChange(text);
        }}
      />
    </Section>
  );
}

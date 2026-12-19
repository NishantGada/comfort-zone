import { useEffect, useState } from 'react';

import { Button } from '@/components/Button';
import { Section } from '@/components/Section';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';
import { describePlace, getDeviceCoordinates, LocationDeniedError } from '@/features/location/deviceLocation';
import type { Coordinates } from '@/features/location/types';
import { LocationPicker } from '@/features/map/LocationPicker';
import { useDebouncedValue } from '@/lib/useDebouncedValue';

type Props = {
  coordinates: Coordinates;
  address: string;
  error?: string;
  onMove: (coordinates: Coordinates) => void;
  onAddressChange: (address: string) => void;
};

export function LocationSection({ coordinates, address, error, onMove, onAddressChange }: Props) {
  const [isLocating, setIsLocating] = useState(false);
  const [problem, setProblem] = useState<string>();
  // Stop suggesting once there is an address the user wrote or kept.
  const [isSuggesting, setIsSuggesting] = useState(address === '');
  const settled = useDebouncedValue(coordinates, 800);

  useEffect(() => {
    if (!isSuggesting) return;
    let isCurrent = true;
    void describePlace(settled).then((suggestion) => {
      if (isCurrent && suggestion) onAddressChange(suggestion);
    });
    return () => {
      isCurrent = false;
    };
    // Only a new place should trigger a suggestion, not a new callback.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled, isSuggesting]);

  const useMyLocation = async () => {
    setIsLocating(true);
    setProblem(undefined);
    try {
      onMove(await getDeviceCoordinates('exact'));
    } catch (failure) {
      setProblem(
        failure instanceof LocationDeniedError
          ? "Location is off for Comfort Zone. Turn it on in your phone's settings, or move the map instead."
          : "We couldn't find your location. Move the map instead.",
      );
    } finally {
      setIsLocating(false);
    }
  };

  const message = problem ?? error;
  return (
    <Section title="Where is it?">
      <Text color="textMuted">Move the map until the pin is on the entrance.</Text>
      <LocationPicker coordinates={coordinates} onChange={onMove} />
      <Button
        variant="secondary"
        icon="locate-outline"
        label="I'm standing at it"
        isLoading={isLocating}
        onPress={() => void useMyLocation()}
      />
      {message && (
        <Text variant="caption" color="danger">
          {message}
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

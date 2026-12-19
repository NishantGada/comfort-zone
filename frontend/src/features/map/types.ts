import type { Coordinates } from '@/features/location/types';

export type MapPin = { id: string; coordinates: Coordinates; title: string; subtitle: string };

export type ToiletMapProps = {
  center: Coordinates;
  radiusKm: number;
  pins: MapPin[];
  showsUser: boolean;
  /** Called with the new centre whenever the map stops moving. */
  onMoved: (center: Coordinates) => void;
  onOpenPin: (id: string) => void;
};

export type LocationPickerProps = {
  coordinates: Coordinates;
  onChange: (coordinates: Coordinates) => void;
};

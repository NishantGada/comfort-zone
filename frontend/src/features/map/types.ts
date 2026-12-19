import type { Coordinates } from '@/features/location/types';

export type MapPin = { id: string; coordinates: Coordinates; title: string };

export type ToiletMapProps = {
  center: Coordinates;
  radiusKm: number;
  pins: MapPin[];
  selectedId: string | null;
  showsUser: boolean;
  onSelect: (id: string) => void;
  /** Where the user dragged the map to, or null once it is back around `center`. */
  onDragged: (center: Coordinates | null) => void;
};

export type LocationPickerProps = {
  coordinates: Coordinates;
  onChange: (coordinates: Coordinates) => void;
};

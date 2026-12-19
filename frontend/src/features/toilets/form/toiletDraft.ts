import type { Coordinates } from '@/features/location/types';
import { photoUrl } from '@/features/photos/photoUrl';
import type { DraftPhoto } from '@/features/photos/types';
import { MAX_PHOTOS } from '@/lib/config';

import type { Feature, Hygiene, Toilet, ToiletRequest, ToiletSize } from '../types';

/** What the form holds while someone fills it in. Null means not answered yet. */
export type ToiletDraft = {
  coordinates: Coordinates | null;
  name: string;
  address: string;
  photos: DraftPhoto[];
  stars: number | null;
  guarded: boolean | null;
  hygiene: Hygiene | null;
  paid: boolean | null;
  feeNote: string;
  womenSafeHygiene: boolean | null;
  womenSafeLocality: boolean | null;
  size: ToiletSize | null;
  features: Feature[];
  openingHours: string;
  description: string;
};

/** Error messages by field, using the same names as the backend. */
export type ToiletErrors = Partial<Record<string, string>>;

/** What to call each required answer when it is missing, in the order of the form. */
const REQUIRED_ANSWERS = [
  ['latitude', 'location'],
  ['photoIds', 'photo'],
  ['name', 'name'],
  ['stars', 'rating'],
  ['hygiene', 'hygiene'],
  ['guarded', 'guarded or not'],
] as const;

export function emptyDraft(coordinates: Coordinates | null): ToiletDraft {
  return {
    coordinates,
    name: '',
    address: '',
    photos: [],
    stars: null,
    guarded: null,
    hygiene: null,
    paid: null,
    feeNote: '',
    womenSafeHygiene: null,
    womenSafeLocality: null,
    size: null,
    features: [],
    openingHours: '',
    description: '',
  };
}

export function draftFrom({ details, features, photos, myRating }: Toilet): ToiletDraft {
  return {
    coordinates: { latitude: details.latitude, longitude: details.longitude },
    name: details.name,
    address: details.address ?? '',
    photos: photos.map(({ id, url }) => ({ id, uri: photoUrl(url) })),
    stars: myRating?.stars ?? null,
    guarded: details.guarded,
    hygiene: details.hygiene,
    paid: details.paid,
    feeNote: details.feeNote ?? '',
    womenSafeHygiene: details.womenSafeHygiene,
    womenSafeLocality: details.womenSafeLocality,
    size: details.size,
    features,
    openingHours: details.openingHours ?? '',
    description: details.description ?? '',
  };
}

export function validate(draft: ToiletDraft): ToiletErrors {
  const errors: ToiletErrors = {};
  if (!draft.coordinates) errors.latitude = 'Choose the location';
  if (!draft.name.trim()) errors.name = 'Give this toilet a name';
  if (draft.photos.length === 0) errors.photoIds = 'Add at least one photo';
  if (draft.photos.length > MAX_PHOTOS) errors.photoIds = `Use ${MAX_PHOTOS} photos or fewer`;
  if (draft.stars === null) errors.stars = 'Rate it out of 5';
  if (draft.guarded === null) errors.guarded = 'Say whether it is guarded';
  if (draft.hygiene === null) errors.hygiene = 'Describe the hygiene';
  return errors;
}

/** For example "photo, rating". */
export function describeMissing(errors: ToiletErrors): string {
  return REQUIRED_ANSWERS.filter(([field]) => errors[field])
    .map(([, label]) => label)
    .join(', ');
}

/** Only call this with a draft that passed `validate`. */
export function toRequest(draft: ToiletDraft, photoIds: string[]): ToiletRequest {
  const { coordinates, photos, stars, guarded, hygiene, ...rest } = draft;
  if (coordinates === null || stars === null || guarded === null || hygiene === null) {
    throw new Error('The draft is incomplete');
  }
  return { ...rest, ...coordinates, stars, guarded, hygiene, photoIds };
}

/** These mirror the backend's enums and responses. */
export type Hygiene = 'SPOTLESS' | 'CLEAN' | 'AVERAGE' | 'POOR';
export type ToiletSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type ToiletStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type Feature =
  | 'WOMENS_SECTION'
  | 'MENS_SECTION'
  | 'ALL_GENDER'
  | 'WHEELCHAIR_ACCESS'
  | 'BABY_CHANGING'
  | 'WESTERN_SEAT'
  | 'SQUAT_SEAT'
  | 'RUNNING_WATER'
  | 'SOAP'
  | 'TOILET_PAPER'
  | 'SANITARY_BIN'
  | 'GOOD_LIGHTING'
  | 'WORKING_LOCKS'
  | 'OPEN_24_HOURS';

/** Null means the contributor left the question unanswered. */
export type ToiletDetails = {
  name: string;
  description: string | null;
  address: string | null;
  latitude: number;
  longitude: number;
  guarded: boolean;
  hygiene: Hygiene;
  size: ToiletSize | null;
  paid: boolean | null;
  feeNote: string | null;
  womenSafeHygiene: boolean | null;
  womenSafeLocality: boolean | null;
  openingHours: string | null;
};

export type ToiletSummary = {
  id: string;
  name: string;
  address: string | null;
  latitude: number;
  longitude: number;
  distanceKm: number | null;
  ratingAverage: number;
  ratingCount: number;
  guarded: boolean;
  hygiene: Hygiene;
  size: ToiletSize | null;
  paid: boolean | null;
  coverPhotoUrl: string | null;
  status: ToiletStatus;
  rejectionReason: string | null;
};

export type Toilet = {
  id: string;
  details: ToiletDetails;
  features: Feature[];
  photos: { id: string; url: string }[];
  ratingAverage: number;
  ratingCount: number;
  myRating: MyRating | null;
  status: ToiletStatus;
  rejectionReason: string | null;
  submittedAt: string;
  submittedByName: string | null;
  mine: boolean;
  version: number;
};

/** What the viewer said about a toilet. */
export type MyRating = { stars: number; comment: string | null };

export type ToiletRequest = ToiletDetails & {
  features: Feature[];
  photoIds: string[];
  stars: number;
};

export type Rating = {
  id: string;
  authorName: string;
  stars: number;
  comment: string | null;
  ratedAt: string;
};

export type ToiletFilters = {
  text?: string;
  guarded?: boolean;
  paid?: boolean;
  safeForWomen?: boolean;
  minRating?: number;
  features?: Feature[];
};

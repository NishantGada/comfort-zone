import type { Choice } from '@/components/ChoiceGroup';

import type { Feature, Hygiene, ToiletSize, ToiletStatus } from './types';

/** All wording for the backend's codes, in the order it is shown. */
export const HYGIENE_LABELS: Record<Hygiene, string> = {
  SPOTLESS: 'Spotless',
  CLEAN: 'Clean',
  AVERAGE: 'Average',
  POOR: 'Poor',
};

export const SIZE_LABELS: Record<ToiletSize, string> = { SMALL: 'Small', MEDIUM: 'Medium', LARGE: 'Large' };

export const STATUS_LABELS: Record<ToiletStatus, string> = {
  PENDING: 'Being checked',
  APPROVED: 'Listed',
  REJECTED: 'Needs changes',
};

export const FEATURE_LABELS: Record<Feature, string> = {
  WOMENS_SECTION: "Women's section",
  MENS_SECTION: "Men's section",
  ALL_GENDER: 'All-gender',
  WHEELCHAIR_ACCESS: 'Wheelchair access',
  BABY_CHANGING: 'Baby changing',
  WESTERN_SEAT: 'Western seat',
  SQUAT_SEAT: 'Squat toilet',
  RUNNING_WATER: 'Running water',
  SOAP: 'Soap',
  TOILET_PAPER: 'Toilet paper',
  SANITARY_BIN: 'Sanitary bin',
  GOOD_LIGHTING: 'Good lighting',
  WORKING_LOCKS: 'Working locks',
  OPEN_24_HOURS: 'Open 24 hours',
};

export const guardedLabel = (guarded: boolean) => (guarded ? 'Guarded' : 'Unguarded');
export const paidLabel = (paid: boolean) => (paid ? 'Paid' : 'Free');

export function ratingLabel(average: number, count: number): string {
  return `${average.toFixed(1)} (${count})`;
}

export function countLabel(count: number): string {
  if (count === 0) return 'None';
  return count === 1 ? '1 toilet' : `${count} toilets`;
}

function toChoices<T extends string>(labels: Record<T, string>): Choice<T>[] {
  return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}

export const HYGIENE_CHOICES = toChoices(HYGIENE_LABELS);
export const SIZE_CHOICES = toChoices(SIZE_LABELS);
export const FEATURE_CHOICES = toChoices(FEATURE_LABELS);
export const GUARDED_CHOICES: Choice<boolean>[] = [true, false].map((value) => ({ value, label: guardedLabel(value) }));
export const PAID_CHOICES: Choice<boolean>[] = [false, true].map((value) => ({ value, label: paidLabel(value) }));
export const YES_NO_CHOICES: Choice<boolean>[] = [
  { value: true, label: 'Yes' },
  { value: false, label: 'No' },
];

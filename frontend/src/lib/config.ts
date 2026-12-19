import Constants from 'expo-constants';

const BACKEND_PORT = 8080;

/** During development the backend runs on the same computer that serves the app. */
function developmentUrl(): string {
  const host = Constants.expoConfig?.hostUri?.split(':')[0] ?? 'localhost';
  return `http://${host}:${BACKEND_PORT}`;
}

/** Set EXPO_PUBLIC_API_URL when building the app for release. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? developmentUrl();

export const RADIUS_OPTIONS_KM = [1, 2, 5, 10, 25] as const;
export const DEFAULT_RADIUS_KM = 2;

export const MAX_PHOTOS = 5;

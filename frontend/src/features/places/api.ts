import { request } from '@/lib/apiClient';

export type Place = {
  name: string;
  /** Tells places with the same name apart, e.g. "Euston Road, London, United Kingdom". */
  detail: string;
  latitude: number;
  longitude: number;
};

export const placeApi = {
  find: (text: string) => request<Place[]>(`/api/places?text=${encodeURIComponent(text)}`),
};

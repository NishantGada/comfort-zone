import type { Coordinates } from '@/features/location/types';
import { request } from '@/lib/apiClient';

import type { Rating, Toilet, ToiletFilters, ToiletRequest, ToiletSummary } from './types';

export type ToiletSearch = { center: Coordinates; radiusKm: number; filters: ToiletFilters };

export const toiletApi = {
  search: ({ center, radiusKm, filters }: ToiletSearch) =>
    request<ToiletSummary[]>(`/api/toilets?${toQuery({ ...center, radiusKm, ...filters })}`),
  get: (id: string) => request<Toilet>(`/api/toilets/${id}`),
  mine: () => request<ToiletSummary[]>('/api/me/toilets'),
  submit: (toilet: ToiletRequest) => request<Toilet>('/api/toilets', { method: 'POST', body: toilet }),
  resubmit: (id: string, toilet: ToiletRequest) =>
    request<Toilet>(`/api/toilets/${id}`, { method: 'PUT', body: toilet }),
  ratings: (id: string) => request<Rating[]>(`/api/toilets/${id}/ratings`),
  rate: (id: string, rating: { stars: number; comment: string }) =>
    request<void>(`/api/toilets/${id}/rating`, { method: 'PUT', body: rating }),
};

function toQuery(values: Record<string, unknown>): string {
  return Object.entries(values)
    .filter(([, value]) => value !== undefined && value !== '')
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join('&');
}

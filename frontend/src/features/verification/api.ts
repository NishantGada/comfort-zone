import type { Toilet, ToiletSummary } from '@/features/toilets/types';
import { request } from '@/lib/apiClient';

const BASE = '/api/verification/toilets';

/** The version tells the server which edit of the listing the reviewer looked at. */
export const verificationApi = {
  pending: () => request<ToiletSummary[]>(BASE),
  approve: ({ id, version }: Toilet) => request<void>(`${BASE}/${id}/approve`, { method: 'POST', body: { version } }),
  reject: ({ id, version }: Toilet, reason: string) =>
    request<void>(`${BASE}/${id}/reject`, { method: 'POST', body: { version, reason } }),
};

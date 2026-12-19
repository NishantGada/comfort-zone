import { request } from '@/lib/apiClient';

import type { Account, Credentials, Registration, Session } from './types';

export const accountApi = {
  register: (registration: Registration) =>
    request<Session>('/api/auth/register', { method: 'POST', body: registration }),
  signIn: (credentials: Credentials) => request<Session>('/api/auth/login', { method: 'POST', body: credentials }),
  me: () => request<Account>('/api/me'),
};

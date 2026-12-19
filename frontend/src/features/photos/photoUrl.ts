import { API_URL } from '@/lib/config';

/** The server sends paths, so the same data works from any address. */
export const photoUrl = (path: string) => API_URL + path;

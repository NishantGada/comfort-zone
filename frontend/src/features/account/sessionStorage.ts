import * as SecureStore from 'expo-secure-store';

import type { Session } from './types';

const KEY = 'session';

/** Keeps the session in the phone's encrypted storage. */
export const sessionStorage = {
  async load(): Promise<Session | null> {
    const saved = await SecureStore.getItemAsync(KEY);
    return saved ? JSON.parse(saved) : null;
  },
  save: (session: Session) => SecureStore.setItemAsync(KEY, JSON.stringify(session)),
  clear: () => SecureStore.deleteItemAsync(KEY),
};

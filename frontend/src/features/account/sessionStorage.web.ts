import type { Session } from './types';

const KEY = 'comfort-zone-session';

/** Browsers have no encrypted storage, so the session only lasts until the tab closes. */
export const sessionStorage = {
  async load(): Promise<Session | null> {
    const saved = window.sessionStorage.getItem(KEY);
    return saved ? JSON.parse(saved) : null;
  },
  async save(session: Session) {
    window.sessionStorage.setItem(KEY, JSON.stringify(session));
  },
  async clear() {
    window.sessionStorage.removeItem(KEY);
  },
};

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { configureSession } from '@/lib/apiClient';
import { queryClient } from '@/lib/queryClient';

import { accountApi } from './api';
import { sessionStorage } from './sessionStorage';
import type { Account, Credentials, Registration, Session } from './types';

type SessionContextValue = {
  /** Null when nobody is signed in. */
  account: Account | null;
  isCompany: boolean;
  /** True after the server ended the session, until someone signs in again. */
  wasSignedOut: boolean;
  signIn: (credentials: Credentials) => Promise<void>;
  register: (registration: Registration) => Promise<void>;
  signOut: () => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [wasSignedOut, setWasSignedOut] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const apply = useCallback((session: Session | null) => {
    configureSession(session?.token ?? null, () => {
      apply(null);
      setWasSignedOut(true);
      void sessionStorage.clear();
    });
    setAccount(session?.account ?? null);
    setWasSignedOut(false);
  }, []);

  // What the server returns depends on who is asking, so open screens have to load again.
  const accountId = isLoading ? undefined : (account?.id ?? null);
  const previousAccountId = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    const isSwitch = previousAccountId.current !== undefined && previousAccountId.current !== accountId;
    previousAccountId.current = accountId;
    if (isSwitch) void queryClient.resetQueries();
  }, [accountId]);

  useEffect(() => {
    sessionStorage
      .load()
      .then((session) => {
        apply(session);
        // Signs out if the server no longer accepts the saved session.
        if (session) void accountApi.me().catch(() => {});
      })
      .catch(() => apply(null))
      .finally(() => setIsLoading(false));
  }, [apply]);

  const value = useMemo<SessionContextValue>(() => {
    const start = async (session: Session) => {
      await sessionStorage.save(session);
      apply(session);
    };
    return {
      account,
      isCompany: account?.role === 'COMPANY',
      wasSignedOut,
      signIn: async (credentials) => start(await accountApi.signIn(credentials)),
      register: async (registration) => start(await accountApi.register(registration)),
      signOut: () => {
        apply(null);
        void sessionStorage.clear();
      },
    };
  }, [account, wasSignedOut, apply]);

  // Screens load data as soon as they appear, so first find out who is signed in.
  return isLoading ? null : <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionContextValue {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return session;
}

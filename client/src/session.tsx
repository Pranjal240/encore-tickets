import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ApiError, request } from './api';
import type { Session } from './types';

const STORAGE_KEY = 'session';

type Api = <T>(method: string, path: string, body?: unknown) => Promise<T>;

interface SessionContextValue {
  session: Session | null;
  signIn(session: Session): void;
  signOut(): void;
  /** `request` with the current token; an expired token ends the session. */
  api: Api;
  /** Last response per path, so a page revisited paints at once. Dropped with the session. */
  cache: Map<string, unknown>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function restore(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(restore);
  const navigate = useNavigate();

  const signIn = useCallback((next: Session) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSession(next);
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
  }, []);

  const token = session?.token;
  const api = useCallback<Api>(
    async <T,>(method: string, path: string, body?: unknown) => {
      try {
        return await request<T>(method, path, { token, body });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401 && token) {
          signOut();
          navigate('/login');
        }
        throw error;
      }
    },
    [token, signOut, navigate],
  );

  const cache = useMemo(() => new Map<string, unknown>(), [token]);
  const value = useMemo(
    () => ({ session, signIn, signOut, api, cache }),
    [session, signIn, signOut, api, cache],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession needs a SessionProvider');
  return value;
}

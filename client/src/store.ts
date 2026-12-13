import { useCallback, useMemo, useSyncExternalStore } from 'react';
import { useSession } from './session';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** A localStorage value that every component reading it sees change at once. */
function useStored<T>(key: string, fallback: T) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(key));
  const value = useMemo(() => {
    try {
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
    // The fallback is a fresh literal on every render; only the stored text matters.
  }, [raw]);
  const set = useCallback(
    (next: T) => {
      localStorage.setItem(key, JSON.stringify(next));
      listeners.forEach((listener) => listener());
    },
    [key],
  );
  return [value, set] as const;
}

/*
 * shortcut: saved, recent and view choices live in this browser, per account. Move them to the API
 * when they should follow someone to another device.
 */
export function useSaved() {
  const { session } = useSession();
  const [ids, setIds] = useStored<number[]>(`saved:${session!.user.id}`, []);
  return {
    ids,
    has: (id: number) => ids.includes(id),
    toggle: (id: number) => setIds(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]),
  };
}

export function useRecent() {
  const { session } = useSession();
  const [ids, setIds] = useStored<number[]>(`recent:${session!.user.id}`, []);
  const visit = useCallback(
    (id: number) => {
      if (ids[0] !== id) setIds([id, ...ids.filter((x) => x !== id)].slice(0, 12));
    },
    [ids, setIds],
  );
  return { ids, visit };
}

export const useViewMode = () => useStored<'grid' | 'list'>('view', 'grid');

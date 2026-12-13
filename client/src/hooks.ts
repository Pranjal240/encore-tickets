import { startTransition, useCallback, useEffect, useState } from 'react';
import { useSession } from './session';

/**
 * GETs `path` (nothing while it is undefined), keeping the previous data on screen while a newer
 * request is in flight.
 */
export function useResource<T>(path?: string) {
  const { api, cache } = useSession();
  const [data, setData] = useState(() => cache.get(path ?? '') as T | undefined);
  const [error, setError] = useState<string>();
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (!path) return;
    let stale = false;
    setError(undefined);
    api<T>('GET', path).then(
      (result) => {
        if (stale) return;
        cache.set(path, result);
        // A view transition paints over open dialogs, so refresh plainly while one is up.
        if (document.querySelector('dialog[open]')) setData(result);
        else startTransition(() => setData(result));
      },
      (reason: Error) => !stale && setError(reason.message),
    );
    return () => {
      stale = true;
    };
  }, [api, cache, path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}

/** The current time, refreshed so "already started" stays true on an open page. */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);
  return now;
}

export function useDebounced<T>(value: T, delayMs = 300) {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delayMs);
    return () => clearTimeout(timer);
  }, [value, delayMs]);
  return settled;
}

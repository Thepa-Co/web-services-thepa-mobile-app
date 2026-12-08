import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';

import { errorMessage } from '../api';

export interface AsyncState<T> {
  data: T | undefined;
  error: string | null;
  loading: boolean;
  reload(): Promise<void>;
}

interface Result<T> {
  run: unknown;
  nonce: number;
  data?: T;
  error: string | null;
}

/**
 * Charge une ressource et la recharge quand `deps` change.
 * Les données précédentes restent affichées pendant un rechargement.
 */
export const useAsync = <T>(load: () => Promise<T>, deps: DependencyList): AsyncState<T> => {
  // eslint-disable-next-line react-hooks/exhaustive-deps, react-hooks/use-memo
  const run = useCallback(load, deps);
  const [nonce, setNonce] = useState(0);
  const [result, setResult] = useState<Result<T>>({ run: null, nonce: -1, error: null });
  const waiters = useRef<(() => void)[]>([]);

  useEffect(() => {
    let cancelled = false;
    const settle = (patch: Partial<Result<T>>) => {
      if (cancelled) return;
      setResult((prev) => ({ ...prev, ...patch, run, nonce }));
      waiters.current.splice(0).forEach((resolve) => resolve());
    };
    run().then(
      (data) => settle({ data, error: null }),
      (err: unknown) => settle({ error: errorMessage(err) }),
    );
    return () => {
      cancelled = true;
    };
  }, [run, nonce]);

  const reload = useCallback(
    () =>
      new Promise<void>((resolve) => {
        waiters.current.push(resolve);
        setNonce((n) => n + 1);
      }),
    [],
  );

  const loading = result.run !== run || result.nonce !== nonce;
  return { data: result.data, error: loading ? null : result.error, loading, reload };
};

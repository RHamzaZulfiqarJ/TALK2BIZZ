"use client";

import { useCallback, useEffect, useState } from "react";

import { ApiError, toApiError } from "@/lib/api";

interface Result<T> {
  key: string;
  data?: T;
  error?: ApiError;
}

/**
 * Load data from the API and re-load when `deps` change or `reload()` is called.
 *
 *   const { data, error, loading, reload } = useApi(
 *     (signal) => leadsApi.list({ page, status }, signal),
 *     [page, status],
 *   );
 *
 * Earlier requests are cancelled when deps change. While reloading, the previous
 * `data` stays available so tables do not flash empty.
 */
export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, deps: readonly unknown[]) {
  const [reloadCount, setReloadCount] = useState(0);
  const [result, setResult] = useState<Result<T>>({ key: "" });

  const key = `${JSON.stringify(deps)}#${reloadCount}`;

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => setResult({ key, data }),
      (error) => {
        if (!controller.signal.aborted) setResult((previous) => ({ ...previous, key, error: toApiError(error) }));
      },
    );
    return () => controller.abort();
    // `load` is a new function on every render; `key` captures what it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);
  const current = result.key === key;

  return {
    data: result.data,
    error: current ? result.error : undefined,
    loading: !current,
    reload,
  };
}

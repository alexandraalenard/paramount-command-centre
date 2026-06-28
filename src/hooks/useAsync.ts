"use client";

// ===========================================================================
// useAsync — run an async function and track loading / error / data.
// Gives every panel a consistent loading and error path.
// ===========================================================================

import { useEffect, useRef, useState } from "react";

interface AsyncState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

export function useAsync<T>(fn: () => Promise<T>): AsyncState<T> {
  const [state, setState] = useState<AsyncState<T>>({
    data: null, error: null, loading: true,
  });

  // Keep the latest fn without making it a dependency (avoids refetch loops).
  const fnRef = useRef(fn);
  fnRef.current = fn;

  useEffect(() => {
    let active = true;
    setState({ data: null, error: null, loading: true });
    fnRef
      .current()
      .then((data) => { if (active) setState({ data, error: null, loading: false }); })
      .catch((e: unknown) => {
        const message = e instanceof Error ? e.message : "Something went wrong.";
        if (active) setState({ data: null, error: message, loading: false });
      });
    return () => { active = false; };
  }, []);

  return state;
}

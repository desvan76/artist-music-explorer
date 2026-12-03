import { useCallback, useEffect, useRef, useState } from 'react';

// Fetches `fetcher` (an async function) on mount and whenever `key`
// changes. Avoids duplicate requests via a mounted/cancelled ref.
export default function useFetch(fetcher, key = '') {
  const [state, setState] = useState({
    data: null,
    error: null,
    loading: true,
  });
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const run = useCallback(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, error: null }));
    fetcherRef
      .current()
      .then((data) => {
        if (!cancelled) setState({ data, error: null, loading: false });
      })
      .catch((err) => {
        if (!cancelled)
          setState({
            data: null,
            error: err?.message || 'Request failed.',
            loading: false,
          });
      });
    return () => {
      cancelled = true;
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(run, [run]);

  const reload = useCallback(() => {
    // force re-run by bumping key through run()
    run();
  }, [run]);

  return { ...state, reload };
}

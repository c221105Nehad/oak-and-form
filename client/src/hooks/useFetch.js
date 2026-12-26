import { useCallback, useEffect, useRef, useState } from 'react';

export default function useFetch(fetcher, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null, status: null });
  const [tick, setTick] = useState(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  useEffect(() => {
    let ignore = false;
    setState((s) => ({ ...s, loading: true, error: null, status: null }));
    fetcherRef
      .current()
      .then((data) => !ignore && setState({ data, loading: false, error: null, status: null }))
      .catch((err) =>
        !ignore &&
        setState({ data: null, loading: false, error: err.userMessage || 'Something went wrong', status: err.response?.status || null })
      );
    return () => { ignore = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...state, reload };
}
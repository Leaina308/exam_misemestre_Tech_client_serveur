import { useEffect, useState } from 'react';
import { api } from './api.js';

// Charge un GET et le recharge quand `path` change. `path` = null : rien à charger.
export function useApi(path) {
  const [state, setState] = useState({ data: null, meta: null, loading: !!path, error: '' });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!path) {
      setState({ data: null, meta: null, loading: false, error: '' });
      return;
    }
    let ignore = false;
    setState((s) => ({ ...s, loading: true, error: '' }));
    api(path)
      .then((r) => {
        if (!ignore) setState({ data: r.data, meta: r.meta ?? null, loading: false, error: '' });
      })
      .catch((e) => {
        if (!ignore) setState({ data: null, meta: null, loading: false, error: e.message });
      });
    return () => {
      ignore = true;
    };
  }, [path, tick]);

  return { ...state, reload: () => setTick((t) => t + 1) };
}

export function useDebounce(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

'use client';
import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';

// Loads one endpoint, ignores answers that arrive after the path changed, and can reload in place.
export function useApi(path) {
  const [state, setState] = useState({});
  const [version, setVersion] = useState(0);
  useEffect(() => {
    if (!path) return undefined;
    let current = true;
    api.get(path).then(
      (json) => current && setState({ path, data: json.data, meta: json.meta }),
      (error) => current && setState({ path, error }),
    );
    return () => { current = false; };
  }, [path, version]);
  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data: state.data, meta: state.meta, error: state.path === path ? state.error : undefined, loading: Boolean(path) && state.path !== path, reload };
}
export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t); }, [value, ms]);
  return v;
}

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async function and tracks { data, error, loading }.
 *
 * Every screen loads data the same way, so this removes repeated
 * useState/useEffect boilerplate. Pass the values the request depends on in
 * `deps` (like useEffect); when they change, the request runs again.
 * `reload()` re-runs it on demand (e.g. the "Try again" button).
 *
 * How it avoids stale results: each run is tagged with a `key`. If an old,
 * slow request finishes after a newer one started, its effect has already been
 * cleaned up (`cancelled = true`), so it can't overwrite newer data.
 * `loading` is derived (the stored key differs from the current key) rather
 * than stored, so it can never get out of sync.
 */
export function useAsync(asyncFn, deps = []) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState({ data: null, error: null, key: null });
  const fnRef = useRef(asyncFn);

  // Always call the latest function without making it a dependency.
  useEffect(() => {
    fnRef.current = asyncFn;
  });

  const key = `${deps.map(String).join('|')}#${version}`;

  useEffect(() => {
    let cancelled = false;
    fnRef.current()
      .then((data) => !cancelled && setState({ data, error: null, key }))
      .catch((error) => !cancelled && setState((s) => ({ ...s, error, key })));
    return () => {
      cancelled = true;
    };
  }, [key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // Lets a screen update its copy after a save without refetching everything.
  const setData = useCallback((updater) => {
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater }));
  }, []);

  return {
    data: state.data,
    error: state.key === key ? state.error : null,
    loading: state.key !== key,
    reload,
    setData,
  };
}

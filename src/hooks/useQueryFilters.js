import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

/** Keeps list filters in the URL so pages are shareable and the mobile category pills stay in sync. */
export default function useQueryFilters(keys) {
  const [sp, setSp] = useSearchParams();
  const filters = useMemo(
    () => Object.fromEntries(keys.map((k) => [k, sp.get(k) || ''])),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sp]
  );
  const setFilter = useCallback((patch) => {
    const next = new URLSearchParams(sp);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    setSp(next, { replace: true });
  }, [sp, setSp]);
  return [filters, setFilter];
}

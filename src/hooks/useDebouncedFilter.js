import { useEffect, useState } from 'react';
import useDebounce from './useDebounce.js';

/** Local text state that commits to the URL filter after the user stops typing. */
export default function useDebouncedFilter(value, commit, delay = 450) {
  const [local, setLocal] = useState(value);
  const debounced = useDebounce(local, delay);
  useEffect(() => { if (debounced !== value) commit(debounced); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setLocal(value); }, [value]);
  return [local, setLocal];
}

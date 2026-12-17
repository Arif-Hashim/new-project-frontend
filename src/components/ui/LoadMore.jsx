import { useEffect, useRef } from 'react';
import Spinner from './Spinner.jsx';

/** Auto-loads the next page when scrolled into view; also works as a button. */
export default function LoadMore({ hasNextPage, isFetching, onLoad }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!hasNextPage || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && !isFetching && onLoad(), { rootMargin: '300px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [hasNextPage, isFetching, onLoad]);
  if (!hasNextPage) return null;
  return (
    <div ref={ref} className="flex justify-center py-4">
      <button type="button" className="btn-outline btn-sm" onClick={onLoad} disabled={isFetching}>
        {isFetching ? <Spinner size={14} /> : 'Load more'}
      </button>
    </div>
  );
}

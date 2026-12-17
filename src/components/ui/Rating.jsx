import { Star } from 'lucide-react';

export default function Rating({ value = 0, count, size = 14, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 text-sm ${className}`} aria-label={`Rated ${value} out of 5`}>
      <Star size={size} className="fill-warn text-warn" aria-hidden="true" />
      <span className="mono font-semibold">{value ? Number(value).toFixed(1) : 'New'}</span>
      {count != null && <span className="text-ink-3">({count})</span>}
    </span>
  );
}

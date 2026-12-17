import { Loader2 } from 'lucide-react';

export default function Spinner({ size = 18, className = '' }) {
  return <Loader2 size={size} className={`animate-spin ${className}`} aria-label="Loading" />;
}

export function FullPageSpinner() {
  return <div className="min-h-screen flex items-center justify-center text-primary"><Spinner size={32} /></div>;
}

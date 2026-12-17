import { BadgeCheck } from 'lucide-react';

export default function VerifiedBadge({ size = 16 }) {
  return <BadgeCheck size={size} className="text-accent shrink-0" aria-label="Verified" />;
}

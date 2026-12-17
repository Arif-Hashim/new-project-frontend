import { getCategory } from '../../config/roleConfig.js';

export default function RoleBadge({ category, label, className = '' }) {
  const cfg = getCategory(category);
  if (!cfg && !label) return null;
  return (
    <span className={`chip ${cfg?.badge || 'chip-muted'} ${className}`}>
      {cfg && <cfg.icon size={12} aria-hidden="true" />}
      <span className="truncate max-w-[160px]">{label || cfg?.label}</span>
    </span>
  );
}

import { NavLink } from 'react-router-dom';

export default function MarketTabs() {
  const cls = ({ isActive }) => `flex-1 text-center min-h-[40px] flex items-center justify-center rounded-lg text-sm font-semibold transition ${isActive ? 'bg-primary text-white' : 'text-ink-2 hover:text-ink'}`;
  return (
    <div className="card p-1 flex gap-1 mb-4 max-w-xs" role="tablist" aria-label="Marketplace">
      <NavLink to="/services" className={cls}>Services</NavLink>
      <NavLink to="/jobs" className={cls}>Jobs & Tasks</NavLink>
    </div>
  );
}

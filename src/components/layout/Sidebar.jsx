import { NavLink, Link } from 'react-router-dom';
import { Home, Compass, ShoppingBag, Briefcase, MessageCircle, Bookmark, User } from 'lucide-react';
import { CATEGORY_LIST } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useUnreadCounts } from '../../hooks/useChat.js';

export default function Sidebar() {
  const { user } = useAuth();
  const { messages } = useUnreadCounts();
  const links = [
    { to: '/', label: 'Home Feed', icon: Home, end: true },
    { to: '/explore', label: 'Explore Talent', icon: Compass },
    { to: '/services', label: 'Services & Gigs', icon: ShoppingBag },
    { to: '/jobs', label: 'Jobs & Tasks', icon: Briefcase },
    { to: '/messages', label: 'Messages', icon: MessageCircle, badge: messages },
    { to: '/saved', label: 'Saved', icon: Bookmark },
    { to: `/u/${user.username}`, label: 'My Profile', icon: User },
  ];
  return (
    <nav aria-label="Main" className="space-y-5">
      <ul className="space-y-1">
        {links.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to}>
            <NavLink
              to={to} end={end}
              className={({ isActive }) => `flex items-center gap-3 px-3 min-h-[44px] rounded-xl text-sm font-medium transition ${isActive ? 'bg-primary/15 text-blue-300' : 'text-ink-2 hover:bg-surface hover:text-ink'}`}
            >
              <Icon size={19} />
              <span className="flex-1">{label}</span>
              {badge > 0 && <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-danger text-[11px] font-bold flex items-center justify-center">{badge}</span>}
            </NavLink>
          </li>
        ))}
      </ul>
      <div>
        <p className="px-3 mb-2 text-[11px] uppercase tracking-wider text-ink-3 font-semibold">Browse by category</p>
        <div className="flex flex-wrap gap-2 px-1">
          {CATEGORY_LIST.map((c) => (
            <Link key={c.key} to={`/explore?category=${c.key}`} className={`chip ${c.badge} hover:brightness-125`}>
              <c.icon size={12} />{c.short}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}

import { NavLink } from 'react-router-dom';
import { Home, Compass, Plus, Briefcase, MessageCircle } from 'lucide-react';
import { useUI } from '../../context/UIContext.jsx';
import { useUnreadCounts } from '../../hooks/useChat.js';

export default function BottomNav() {
  const { setCreateOpen } = useUI();
  const { messages } = useUnreadCounts();
  const item = ({ isActive }) => `flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[44px] text-[11px] font-medium ${isActive ? 'text-blue-400' : 'text-ink-3'}`;

  return (
    <nav aria-label="Primary" className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-bg/90 backdrop-blur-md border-t border-line flex items-center px-2 pb-[env(safe-area-inset-bottom)]">
      <NavLink to="/" end className={item}><Home size={22} />Feed</NavLink>
      <NavLink to="/explore" className={item}><Compass size={22} />Explore</NavLink>
      <button type="button" onClick={() => setCreateOpen(true)} aria-label="Create" className="flex-1 flex justify-center">
        <span className="-mt-6 h-14 w-14 rounded-full bg-primary shadow-lg shadow-primary/40 flex items-center justify-center border-4 border-bg"><Plus size={26} /></span>
      </button>
      <NavLink to="/jobs" className={({ isActive }) => item({ isActive: isActive || window.location.pathname.startsWith('/services') })}><Briefcase size={22} />Work</NavLink>
      <NavLink to="/messages" className={item}>
        <span className="relative"><MessageCircle size={22} />
          {messages > 0 && <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-danger text-[10px] font-bold flex items-center justify-center">{messages}</span>}
        </span>Chat
      </NavLink>
    </nav>
  );
}

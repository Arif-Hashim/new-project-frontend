import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, MessageCircle, Plus, Search, Layers } from 'lucide-react';
import { APP_NAME } from '../../config/roleConfig.js';
import { useUI } from '../../context/UIContext.jsx';
import { useUnreadCounts } from '../../hooks/useChat.js';
import UserMenu from './UserMenu.jsx';

const Badge = ({ n }) => (n > 0 ? (
  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-[10px] font-bold flex items-center justify-center">{n > 9 ? '9+' : n}</span>
) : null);

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-extrabold text-lg tracking-tight shrink-0">
      <span className="h-8 w-8 rounded-xl bg-primary flex items-center justify-center"><Layers size={18} /></span>
      <span className="hidden sm:inline">{APP_NAME}</span>
    </Link>
  );
}

export default function Navbar() {
  const navigate = useNavigate();
  const { setCreateOpen } = useUI();
  const { messages, notifications } = useUnreadCounts();
  const [q, setQ] = useState('');
  const [mobileSearch, setMobileSearch] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    navigate(`/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
    setMobileSearch(false);
  };

  const iconBtn = 'relative h-11 w-11 flex items-center justify-center rounded-xl text-ink-2 hover:bg-elevated hover:text-ink';

  return (
    <header className="sticky top-0 z-30 h-16 bg-bg/80 backdrop-blur-md border-b border-line">
      <div className="mx-auto max-w-7xl h-full px-3 sm:px-4 lg:px-6 flex items-center gap-3">
        <Logo />
        <form onSubmit={submit} className="hidden md:flex flex-1 max-w-xl mx-auto relative" role="search">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" placeholder="Search roles, math tutors, plumbers, React devs, or city…" className="input pl-10 rounded-full bg-surface" />
        </form>

        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="md:hidden h-11 w-11 flex items-center justify-center rounded-xl text-ink-2 hover:bg-elevated" onClick={() => setMobileSearch((s) => !s)} aria-label="Search">
            <Search size={20} />
          </button>
          <button type="button" onClick={() => setCreateOpen(true)} className="btn-primary hidden lg:inline-flex mr-1"><Plus size={16} />Create</button>
          <Link to="/messages" className={`${iconBtn} hidden lg:flex`} aria-label="Messages"><MessageCircle size={20} /><Badge n={messages} /></Link>
          <Link to="/notifications" className={iconBtn} aria-label="Notifications"><Bell size={20} /><Badge n={notifications} /></Link>
          <div className="ml-1"><UserMenu /></div>
        </div>
      </div>

      {mobileSearch && (
        <form onSubmit={submit} className="md:hidden absolute inset-x-0 top-16 bg-bg border-b border-line p-3" role="search">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" placeholder="Search tutors, plumbers, devs, city…" className="input rounded-full" />
        </form>
      )}
    </header>
  );
}

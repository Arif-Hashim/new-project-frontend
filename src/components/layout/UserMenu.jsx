import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, LogOut, Settings, Shield, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';

export default function UserMenu() {
  const { user, logout, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const Item = ({ to, icon: Icon, children }) => (
    <Link to={to} onClick={() => setOpen(false)} className="flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm text-ink-2 hover:bg-surface hover:text-ink">
      <Icon size={16} />{children}
    </Link>
  );

  return (
    <div className="relative" ref={ref}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} aria-label="Account menu" className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
        <Avatar src={user.avatarUrl} name={user.fullName} size="sm" status={user.availabilityStatus} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-64 bg-elevated border border-line-strong rounded-2xl shadow-2xl p-2 z-50">
          <div className="px-3 py-2.5 border-b border-line-strong mb-1">
            <p className="font-semibold truncate">{user.fullName}</p>
            <p className="text-xs text-ink-3 truncate mb-1.5">@{user.username}</p>
            <RoleBadge category={user.primaryCategory} label={user.roleTitle} />
          </div>
          <Item to={`/u/${user.username}`} icon={UserIcon}>My profile</Item>
          <Item to="/settings/profile" icon={Settings}>Edit profile</Item>
          <Item to="/saved" icon={Bookmark}>Saved posts</Item>
          {isAdmin && <Item to="/admin" icon={Shield}>Admin panel</Item>}
          <button type="button" onClick={async () => { setOpen(false); await logout(); navigate('/auth'); }} className="w-full flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm text-danger hover:bg-danger/10">
            <LogOut size={16} />Log out
          </button>
        </div>
      )}
    </div>
  );
}

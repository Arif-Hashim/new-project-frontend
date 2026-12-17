import { Search } from 'lucide-react';
import { useSocket } from '../../context/SocketContext.jsx';
import { timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import { RowSkeleton } from '../ui/Skeletons.jsx';

export default function ConversationList({ items, loading, activeId, onSelect, search, setSearch }) {
  const { isOnline } = useSocket();
  const shown = (items || []).filter((c) => !search || c.other?.fullName?.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col h-full">
      <div className="p-3 border-b border-line">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" />
          <input className="input pl-9 rounded-full" placeholder="Search conversations" aria-label="Search conversations" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {loading && <RowSkeleton />}
        {!loading && shown.length === 0 && <p className="text-sm text-ink-3 text-center p-6">{search ? 'No matches.' : 'No conversations yet. Message someone from Explore or a service page.'}</p>}
        <ul>
          {shown.map((c) => (
            <li key={c._id}>
              <button type="button" onClick={() => onSelect(c)} aria-current={activeId === c._id}
                className={`w-full flex items-center gap-3 px-3 py-3 text-left min-h-[64px] transition ${activeId === c._id ? 'bg-primary/10' : 'hover:bg-surface-hover'}`}>
                <Avatar src={c.other?.avatarUrl} name={c.other?.fullName} size="md" online={isOnline(c.other?._id)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm truncate">{c.other?.fullName}</span>
                    <span className="text-[11px] text-ink-3 shrink-0">{c.lastMessageAt && c.lastMessageText ? timeAgo(c.lastMessageAt) : ''}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <RoleBadge category={c.other?.primaryCategory} label={c.other?.roleTitle} className="!text-[10px] !py-0 shrink-0 max-w-[110px]" />
                    <p className={`text-xs truncate flex-1 ${c.unreadCount ? 'text-ink font-medium' : 'text-ink-3'}`}>{c.lastMessageText || 'Say hello 👋'}</p>
                    {c.unreadCount > 0 && <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-primary text-[11px] font-bold flex items-center justify-center shrink-0">{c.unreadCount}</span>}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

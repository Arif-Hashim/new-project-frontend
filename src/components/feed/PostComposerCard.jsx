import { useAuth } from '../../context/AuthContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { POST_TYPES } from '../../config/roleConfig.js';
import Avatar from '../ui/Avatar.jsx';

export default function PostComposerCard() {
  const { user } = useAuth();
  const { openComposer } = useUI();
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Avatar src={user.avatarUrl} name={user.fullName} />
        <button type="button" onClick={() => openComposer('update')} className="flex-1 text-left min-h-[44px] px-4 rounded-full bg-bg border border-line-strong text-sm text-ink-3 hover:border-ink-3 truncate">
          Share an update, showcase work, or post a requirement…
        </button>
      </div>
      <div className="flex gap-2 overflow-x-auto scrollbar-hide">
        {POST_TYPES.slice(0, 4).map((t) => (
          <button key={t.value} type="button" onClick={() => openComposer(t.value)} className={`chip ${t.cls} min-h-[32px] shrink-0 hover:brightness-125`}>{t.label}</button>
        ))}
      </div>
    </div>
  );
}

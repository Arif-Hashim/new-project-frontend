import { Link } from 'react-router-dom';
import { MapPin, MessageCircle } from 'lucide-react';
import { RATE_UNIT_LABELS } from '../../config/roleConfig.js';
import { useStartChat } from '../../hooks/useChat.js';
import { useSocket } from '../../context/SocketContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatMoney } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import Rating from '../ui/Rating.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import Spinner from '../ui/Spinner.jsx';
import VerifiedBadge from '../ui/VerifiedBadge.jsx';

const rateLine = (d = {}) => {
  const amount = d.rateAmount ?? d.feeAmount;
  if (!amount) return null;
  const unit = RATE_UNIT_LABELS[d.rateUnit || d.feeUnit] || '';
  return `${formatMoney(amount)} ${unit}`;
};

export default function UserCard({ user }) {
  const { user: me } = useAuth();
  const { isOnline } = useSocket();
  const startChat = useStartChat();
  const d = user.roleDetails || {};
  const rate = rateLine(d);
  const chips = [...(d.educationLevels || []), ...(d.teachingModes || [])].slice(0, 4);
  const skills = (d.skills || d.subjects || d.specialties || d.workTypes || []).slice(0, 3);
  const self = String(me._id) === String(user._id);

  return (
    <article className="card card-hover p-4 flex flex-col gap-3">
      <div className="flex gap-3">
        <Link to={`/u/${user.username}`}><Avatar src={user.avatarUrl} name={user.fullName} size="lg" status={user.availabilityStatus} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Link to={`/u/${user.username}`} className="font-semibold truncate hover:underline">{user.fullName}</Link>
            {user.isVerified && <VerifiedBadge size={15} />}
          </div>
          <p className="text-xs text-ink-3 truncate">@{user.username}{isOnline(user._id) && <span className="text-accent"> · online</span>}</p>
          <div className="mt-1.5"><RoleBadge category={user.primaryCategory} label={user.roleTitle} /></div>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="inline-flex items-center gap-1 text-ink-2"><MapPin size={13} />{user.city}{user.area ? `, ${user.area}` : ''}</span>
        <Rating value={user.ratingAvg} count={user.ratingCount} />
      </div>
      {(chips.length > 0 || skills.length > 0) && (
        <div className="flex flex-wrap gap-1.5">
          {chips.map((c) => <span key={c} className="chip bg-sky-500/10 text-sky-400 border-sky-500/30">{c}</span>)}
          {skills.map((s) => <span key={s} className="chip-muted">{s}</span>)}
        </div>
      )}
      {rate && <p className="mono text-sm font-semibold text-success">{rate}</p>}
      <div className="grid grid-cols-2 gap-2 mt-auto">
        <Link to={`/u/${user.username}`} className="btn-outline">View Profile</Link>
        <button type="button" className="btn-primary" disabled={self || startChat.isPending} onClick={() => startChat.mutate({ userId: user._id })}>
          {startChat.isPending ? <Spinner size={14} /> : <MessageCircle size={15} />}Message
        </button>
      </div>
    </article>
  );
}

import { Link } from 'react-router-dom';
import { CalendarCheck, Flag, MapPin, MessageCircle, Pencil, Phone, Share2, Zap } from 'lucide-react';
import toast from 'react-hot-toast';
import { AVAILABILITY_STYLES, getCategory } from '../../config/roleConfig.js';
import { useSetAvailability } from '../../hooks/useRoleProfile.js';
import { useStartChat } from '../../hooks/useChat.js';
import { useSocket } from '../../context/SocketContext.jsx';
import Avatar from '../ui/Avatar.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import Rating from '../ui/Rating.jsx';
import VerifiedBadge from '../ui/VerifiedBadge.jsx';

export default function ProfileHeader({ user, stats, isSelf, onReport }) {
  const startChat = useStartChat();
  const setAvail = useSetAvailability();
  const { isOnline } = useSocket();
  const cfg = getCategory(user.primaryCategory);
  const isTutor = user.primaryCategory === 'education';
  const canHire = user.primaryCategory !== 'client';

  const share = async () => {
    const url = `${window.location.origin}/u/${user.username}`;
    if (navigator.share) { try { await navigator.share({ title: user.fullName, url }); return; } catch { /* cancelled */ } }
    try { await navigator.clipboard.writeText(url); toast.success('Profile link copied'); } catch { toast.error('Could not copy link'); }
  };

  const hello = () => startChat.mutate({
    userId: user._id,
    draft: `Hi ${user.fullName.split(' ')[0]}, I found your profile on WorkSphere and would like to ${isTutor ? 'book a class' : 'hire you'}.`,
  });

  return (
    <section className="card overflow-hidden" aria-label="Profile header">
      <div className="h-36 md:h-48 bg-gradient-to-br from-primary/40 via-elevated to-accent/30 relative">
        {user.coverUrl && <img src={user.coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />}
      </div>
      <div className="px-4 md:px-6 pb-5">
        <div className="-mt-12 md:-mt-14 flex items-end justify-between gap-3">
          <div className="rounded-full border-4 border-surface bg-surface">
            <Avatar src={user.avatarUrl} name={user.fullName} size="xl" status={user.availabilityStatus} />
          </div>
          <div className="hidden sm:flex gap-2 pb-1">
            <button type="button" className="btn-outline btn-sm" onClick={share}><Share2 size={14} />Share</button>
            {!isSelf && <button type="button" className="btn-ghost btn-sm" onClick={onReport}><Flag size={14} />Report</button>}
          </div>
        </div>

        <div className="mt-3 space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl md:text-2xl font-bold">{user.fullName}</h1>
            {user.isVerified && <VerifiedBadge size={20} />}
            {user.plan === 'pro' && <span className="chip bg-warn/15 text-warn border-warn/30"><Zap size={11} />Pro</span>}
            {user.isFeatured && <span className="chip bg-primary/15 text-blue-300 border-primary/30">Featured</span>}
          </div>
          <p className="text-sm text-ink-3">@{user.username}{isOnline(user._id) && <span className="ml-2 text-accent">● online</span>}</p>
          <div className="flex items-center gap-x-4 gap-y-2 flex-wrap">
            <RoleBadge category={user.primaryCategory} label={user.roleTitle} />
            <span className="inline-flex items-center gap-1 text-sm text-ink-2"><MapPin size={14} />{user.city}{user.area ? `, ${user.area}` : ''}</span>
            <Rating value={user.ratingAvg} count={user.ratingCount} />
            <span className={`text-sm font-medium ${AVAILABILITY_STYLES[user.availabilityStatus]?.text}`}>{user.availabilityStatus}</span>
          </div>
          {user.bio && <p className="text-sm text-ink-2 leading-relaxed max-w-2xl">{user.bio}</p>}
          <p className="text-xs text-ink-3">{stats?.postsCount ?? 0} posts · {stats?.servicesCount ?? 0} active services{cfg ? ` · ${cfg.label}` : ''}</p>
        </div>

        {isSelf ? (
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-ink-3 mr-1">Availability:</span>
              {Object.keys(AVAILABILITY_STYLES).map((s) => (
                <button key={s} type="button" disabled={setAvail.isPending} onClick={() => setAvail.mutate(s)} aria-pressed={user.availabilityStatus === s}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border flex items-center gap-1.5 ${user.availabilityStatus === s ? 'bg-elevated border-ink-3 text-ink' : 'border-line-strong text-ink-3 hover:text-ink'}`}>
                  <span className={`h-2 w-2 rounded-full ${AVAILABILITY_STYLES[s].dot}`} />{s}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <Link to="/settings/profile" className="btn-primary flex-1 sm:flex-none"><Pencil size={15} />Edit profile</Link>
              <button type="button" className="btn-outline sm:hidden" onClick={share} aria-label="Share profile"><Share2 size={16} /></button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" className="btn-primary flex-1 sm:flex-none" disabled={startChat.isPending} onClick={() => startChat.mutate({ userId: user._id })}><MessageCircle size={16} />Message</button>
            {canHire && <button type="button" className="btn-outline flex-1 sm:flex-none" disabled={startChat.isPending} onClick={hello}><CalendarCheck size={16} />{isTutor ? 'Book' : 'Hire'}</button>}
            {user.phone && <a href={`tel:${user.phone}`} className="btn-outline flex-1 sm:flex-none"><Phone size={16} />Call</a>}
            <button type="button" className="btn-ghost sm:hidden" onClick={share} aria-label="Share profile"><Share2 size={16} /></button>
            <button type="button" className="btn-ghost sm:hidden" onClick={onReport} aria-label="Report"><Flag size={16} /></button>
          </div>
        )}
      </div>
    </section>
  );
}

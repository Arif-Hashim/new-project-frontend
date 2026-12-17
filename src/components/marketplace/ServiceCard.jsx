import { Link } from 'react-router-dom';
import { ImageIcon, MessageSquare, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { RATE_UNIT_LABELS } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import useInquire from '../../hooks/useInquire.js';
import { formatMoney } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import Rating from '../ui/Rating.jsx';
import Spinner from '../ui/Spinner.jsx';

export default function ServiceCard({ service, manage, onTogglePause, onDelete }) {
  const { user } = useAuth();
  const inquire = useInquire();
  const p = service.provider || {};
  const own = String(service.providerId) === String(user._id);
  const cover = service.images?.[0]?.url;

  return (
    <article className={`card card-hover overflow-hidden flex flex-col ${!service.isActive ? 'opacity-70' : ''}`}>
      <Link to={`/services/${service._id}`} className="relative block aspect-video bg-gradient-to-br from-primary/20 to-accent/20" aria-label={service.title}>
        {cover ? <img src={cover} alt="" loading="lazy" className="w-full h-full object-cover" /> : <span className="absolute inset-0 flex items-center justify-center text-ink-3"><ImageIcon size={32} /></span>}
        {service.isFeatured && <span className="absolute top-2 left-2 chip bg-warn/90 text-black border-transparent">Featured</span>}
        {!service.isActive && <span className="absolute top-2 right-2 chip bg-black/70 border-line-strong text-ink-2">Paused</span>}
      </Link>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <Link to={`/u/${p.username}`} className="flex items-center gap-2 min-w-0">
          <Avatar src={p.avatarUrl} name={p.fullName} size="xs" />
          <span className="text-sm font-medium truncate">{p.fullName}</span>
          <RoleBadge category={p.primaryCategory} label={p.roleTitle} className="!text-[10px] !py-0.5 ml-auto shrink-0" />
        </Link>
        <Link to={`/services/${service._id}`} className="font-semibold leading-snug line-clamp-2 hover:text-blue-300">{service.title}</Link>
        <Rating value={p.ratingAvg} count={p.ratingCount} />
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          <div>
            <p className="text-[11px] text-ink-3 leading-none">From</p>
            <p className="mono font-bold text-lg leading-tight">{formatMoney(service.price)}<span className="text-xs text-ink-3 font-normal"> {service.priceUnit !== 'fixed' ? RATE_UNIT_LABELS[service.priceUnit] : ''}</span></p>
          </div>
          {manage ? (
            <div className="flex gap-1">
              <Link to={`/services/${service._id}/edit`} className="btn-outline btn-sm !px-2.5" aria-label="Edit service"><Pencil size={14} /></Link>
              <button type="button" className="btn-outline btn-sm !px-2.5" onClick={() => onTogglePause(service)} aria-label={service.isActive ? 'Pause service' : 'Resume service'}>{service.isActive ? <Pause size={14} /> : <Play size={14} />}</button>
              <button type="button" className="btn-danger btn-sm !px-2.5" onClick={() => onDelete(service)} aria-label="Delete service"><Trash2 size={14} /></button>
            </div>
          ) : !own && (
            <button type="button" className="btn-primary btn-sm" disabled={inquire.isPending} onClick={() => inquire.mutate(service)}>
              {inquire.isPending ? <Spinner size={14} /> : <MessageSquare size={14} />}Inquire
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

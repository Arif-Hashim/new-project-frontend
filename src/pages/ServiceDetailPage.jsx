import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ChevronDown, Clock, ImageIcon, MapPin, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';
import { RATE_UNIT_LABELS } from '../config/roleConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import useInquire from '../hooks/useInquire.js';
import { formatMoney } from '../utils/format.js';
import Avatar from '../components/ui/Avatar.jsx';
import ConfirmModal from '../components/ui/ConfirmModal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import Rating from '../components/ui/Rating.jsx';
import RoleBadge from '../components/ui/RoleBadge.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import VerifiedBadge from '../components/ui/VerifiedBadge.jsx';

export default function ServiceDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const inquire = useInquire();
  const [img, setImg] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const { data, isPending, isError } = useQuery({ queryKey: ['service', id], queryFn: () => servicesApi.get(id) });
  const remove = useMutation({
    mutationFn: () => servicesApi.remove(id),
    onSuccess: () => { toast.success('Service deleted'); qc.invalidateQueries({ queryKey: ['services'] }); navigate('/services'); },
    onError: (e) => toast.error(errMsg(e)),
  });

  if (isPending) return <div className="space-y-4"><div className="skeleton aspect-video" /><div className="skeleton h-40" /></div>;
  if (isError) return <EmptyState icon={ImageIcon} title="Service not found" text="It may have been removed or paused." action={<Link to="/services" className="btn-primary">Browse services</Link>} />;

  const s = data.service;
  const p = s.provider || {};
  const own = String(s.providerId) === String(user._id);

  return (
    <div className="space-y-4">
      <Link to="/services" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} />All services</Link>
      <div className="grid lg:grid-cols-5 gap-5">
        <div className="lg:col-span-3 space-y-4">
          <div className="card overflow-hidden">
            <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
              {s.images?.[img] ? <img src={s.images[img].url} alt="" className="w-full h-full object-cover" /> : <ImageIcon size={40} className="text-ink-3" />}
            </div>
            {s.images?.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto scrollbar-hide">
                {s.images.map((im, i) => (
                  <button key={im.url} type="button" onClick={() => setImg(i)} aria-label={`Image ${i + 1}`} className={`h-16 w-24 shrink-0 rounded-lg overflow-hidden border-2 ${i === img ? 'border-primary' : 'border-transparent opacity-70'}`}><img src={im.url} alt="" className="w-full h-full object-cover" /></button>
                ))}
              </div>
            )}
          </div>
          <div className="card p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <h1 className="text-xl md:text-2xl font-bold leading-snug">{s.title}</h1>
              {!s.isActive && <span className="chip bg-warn/15 text-warn border-warn/30 shrink-0">Paused</span>}
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-ink-2">
              {s.city && <span className="inline-flex items-center gap-1"><MapPin size={14} />{s.city}{s.area ? `, ${s.area}` : ''}</span>}
              {s.deliveryOrVisitTime && <span className="inline-flex items-center gap-1"><Clock size={14} />{s.deliveryOrVisitTime}</span>}
            </div>
            <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-ink-2">{s.description}</p>
            {s.subTags?.length > 0 && <div className="flex flex-wrap gap-1.5">{s.subTags.map((t) => <span key={t} className="chip-muted">{t}</span>)}</div>}
          </div>
          {s.faqs?.length > 0 && (
            <div className="card p-5">
              <h2 className="font-semibold mb-3">FAQs</h2>
              <div className="divide-y divide-line">
                {s.faqs.map((f, i) => (
                  <details key={i} className="group py-3">
                    <summary className="flex items-center justify-between gap-3 cursor-pointer list-none font-medium text-sm min-h-[32px]">{f.question}<ChevronDown size={16} className="transition group-open:rotate-180 text-ink-3 shrink-0" /></summary>
                    <p className="text-sm text-ink-2 mt-2">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
        </div>

        <aside className="lg:col-span-2 space-y-4">
          <div className="card p-5 space-y-4 lg:sticky lg:top-20">
            <div>
              <p className="text-xs text-ink-3">Starting at</p>
              <p className="mono text-3xl font-bold">{formatMoney(s.price)}</p>
              <p className="text-sm text-ink-2">{RATE_UNIT_LABELS[s.priceUnit]}</p>
            </div>
            {own || isAdmin ? (
              <div className="flex gap-2">
                <Link to={`/services/${s._id}/edit`} className="btn-primary flex-1"><Pencil size={15} />Edit</Link>
                <button type="button" className="btn-danger" onClick={() => setConfirming(true)} aria-label="Delete service"><Trash2 size={16} /></button>
              </div>
            ) : (
              <button type="button" className="btn-primary w-full" disabled={inquire.isPending} onClick={() => inquire.mutate(s)}>{inquire.isPending ? <Spinner size={16} /> : <MessageSquare size={16} />}Inquire / Send offer</button>
            )}
            <Link to={`/u/${p.username}`} className="flex items-center gap-3 pt-4 border-t border-line">
              <Avatar src={p.avatarUrl} name={p.fullName} size="lg" status={p.availabilityStatus} />
              <div className="min-w-0">
                <p className="font-semibold flex items-center gap-1.5 truncate">{p.fullName}{p.isVerified && <VerifiedBadge size={15} />}</p>
                <div className="my-1"><RoleBadge category={p.primaryCategory} label={p.roleTitle} /></div>
                <Rating value={p.ratingAvg} count={p.ratingCount} />
              </div>
            </Link>
          </div>
        </aside>
      </div>
      <ConfirmModal open={confirming} onClose={() => setConfirming(false)} title="Delete service?" text="This cannot be undone." confirmLabel="Delete" loading={remove.isPending} onConfirm={() => remove.mutate()} />
    </div>
  );
}

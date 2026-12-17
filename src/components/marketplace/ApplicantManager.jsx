import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCircle, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobsApi } from '../../api/marketplaceApi.js';
import { errMsg } from '../../api/axiosClient.js';
import { APPLICATION_STATUSES, RATE_UNIT_LABELS } from '../../config/roleConfig.js';
import { useStartChat } from '../../hooks/useChat.js';
import { formatMoney, timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Rating from '../ui/Rating.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';
import StatusBadge from '../ui/StatusBadge.jsx';

const NEXT = { pending: 'shortlisted', shortlisted: 'interviewing', interviewing: 'hired' };

/** Employer-only applicant pipeline: pending → shortlisted → interviewing → hired / rejected. */
export default function ApplicantManager({ jobId }) {
  const qc = useQueryClient();
  const startChat = useStartChat();
  const [filter, setFilter] = useState('');
  const { data, isPending } = useQuery({ queryKey: ['applications', jobId], queryFn: () => jobsApi.applications(jobId) });

  const setStatus = useMutation({
    mutationFn: ({ id, status }) => jobsApi.setApplicationStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['applications', jobId] }); toast.success('Status updated'); },
    onError: (e) => toast.error(errMsg(e)),
  });

  const items = data?.items || [];
  const shown = filter ? items.filter((a) => a.status === filter) : items;
  const count = (s) => items.filter((a) => a.status === s).length;

  return (
    <section aria-label="Applicants" className="space-y-3">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button type="button" onClick={() => setFilter('')} className={`chip shrink-0 min-h-[34px] ${!filter ? 'bg-primary border-primary text-white' : 'chip-muted'}`}>All ({items.length})</button>
        {APPLICATION_STATUSES.map((s) => (
          <button key={s.value} type="button" onClick={() => setFilter(s.value)} className={`chip shrink-0 min-h-[34px] ${filter === s.value ? 'bg-primary border-primary text-white' : 'chip-muted'}`}>{s.label} ({count(s.value)})</button>
        ))}
      </div>

      {isPending && <div className="skeleton h-32" />}
      {!isPending && shown.length === 0 && <EmptyState icon={Users} title="No applicants here" text={items.length ? 'Try another status filter.' : 'Applications will show up here as people apply.'} />}

      <ul className="space-y-3">
        {shown.map((a) => {
          const p = a.applicant || {};
          const next = NEXT[a.status];
          return (
            <li key={a._id} className="card p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Link to={`/u/${p.username}`}><Avatar src={p.avatarUrl} name={p.fullName} size="md" status={p.availabilityStatus} /></Link>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link to={`/u/${p.username}`} className="font-semibold hover:underline">{p.fullName}</Link>
                    <StatusBadge status={a.status} />
                  </div>
                  <div className="flex items-center gap-3 flex-wrap mt-1"><RoleBadge category={p.primaryCategory} label={p.roleTitle} /><Rating value={p.ratingAvg} count={p.ratingCount} /></div>
                </div>
                <span className="text-xs text-ink-3 shrink-0">{timeAgo(a.createdAt)}</span>
              </div>
              <p className="text-sm text-ink-2 whitespace-pre-wrap break-words">{a.coverNote}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {a.proposedRate != null && <span>Proposed: <b className="mono text-success">{formatMoney(a.proposedRate)}</b> <span className="text-ink-3 text-xs">{RATE_UNIT_LABELS[a.rateUnit] || ''}</span></span>}
                {a.estimatedTimeline && <span>Timeline: <b>{a.estimatedTimeline}</b></span>}
              </div>
              <div className="flex flex-wrap gap-2 pt-1 border-t border-line">
                <select className="input !min-h-[36px] !w-auto text-xs" value={a.status} aria-label="Application status" onChange={(e) => setStatus.mutate({ id: a._id, status: e.target.value })}>
                  {APPLICATION_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                {next && <button type="button" className="btn-primary btn-sm" disabled={setStatus.isPending} onClick={() => setStatus.mutate({ id: a._id, status: next })}>Move to {next}</button>}
                {a.status !== 'rejected' && a.status !== 'hired' && <button type="button" className="btn-danger btn-sm" onClick={() => setStatus.mutate({ id: a._id, status: 'rejected' })}>Reject</button>}
                <button type="button" className="btn-outline btn-sm ml-auto" onClick={() => startChat.mutate({ userId: p._id })}><MessageCircle size={13} />Message</button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

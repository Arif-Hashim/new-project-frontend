import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Ban, Flag, ShieldCheck, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminApi } from '../api/miscApi.js';
import { errMsg } from '../api/axiosClient.js';
import useDebounce from '../hooks/useDebounce.js';
import { timeAgo } from '../utils/format.js';
import Avatar from '../components/ui/Avatar.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import RoleBadge from '../components/ui/RoleBadge.jsx';

const TABS = [{ k: 'reports', l: 'Reports' }, { k: 'users', l: 'Users' }, { k: 'stats', l: 'Overview' }];

function targetPreview(r) {
  const t = r.target;
  if (!t) return { text: 'Content already removed', href: null };
  switch (r.targetType) {
    case 'post': return { text: t.content?.slice(0, 160), href: `/post/${r.targetId}` };
    case 'user': return { text: `${t.fullName} (@${t.username})`, href: `/u/${t.username}` };
    case 'service': return { text: t.title, href: `/services/${r.targetId}` };
    case 'job': return { text: t.title, href: `/jobs/${r.targetId}` };
    default: return { text: t.text?.slice(0, 160), href: null };
  }
}

function Reports() {
  const qc = useQueryClient();
  const [status, setStatus] = useState('open');
  const { data, isPending } = useQuery({ queryKey: ['admin', 'reports', status], queryFn: () => adminApi.reports({ status }) });
  const resolve = useMutation({
    mutationFn: (v) => adminApi.resolveReport(v.id, v.body),
    onSuccess: () => { toast.success('Report updated'); qc.invalidateQueries({ queryKey: ['admin'] }); qc.invalidateQueries({ queryKey: ['feed'] }); },
    onError: (e) => toast.error(errMsg(e)),
  });
  return (
    <div className="space-y-3">
      <div className="flex gap-2">{['open', 'resolved', 'dismissed'].map((s) => <button key={s} type="button" onClick={() => setStatus(s)} className={`chip min-h-[34px] capitalize ${status === s ? 'bg-primary border-primary text-white' : 'chip-muted'}`}>{s}</button>)}</div>
      {isPending && <div className="skeleton h-28" />}
      {data?.items.length === 0 && <EmptyState icon={Flag} title={`No ${status} reports`} />}
      {data?.items.map((r) => {
        const pv = targetPreview(r);
        return (
          <article key={r._id} className="card p-4 space-y-2">
            <div className="flex items-center gap-2 flex-wrap text-sm">
              <span className="chip bg-danger/15 text-danger border-danger/30 uppercase">{r.targetType}</span>
              <span className="text-ink-3">reported by @{r.reporter?.username} · {timeAgo(r.createdAt)}</span>
            </div>
            <p className="text-sm"><b>Reason:</b> {r.reason}</p>
            <div className="rounded-xl bg-bg border border-line p-3 text-sm text-ink-2 break-words">{pv.text || '—'}{pv.href && <Link to={pv.href} className="block text-blue-400 mt-1 text-xs hover:underline">Open</Link>}</div>
            {r.status === 'open' && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className="btn-outline btn-sm" onClick={() => resolve.mutate({ id: r._id, body: { status: 'dismissed' } })}>Dismiss</button>
                <button type="button" className="btn-outline btn-sm" onClick={() => resolve.mutate({ id: r._id, body: { status: 'resolved' } })}>Mark resolved</button>
                {pv.text !== 'Content already removed' && <button type="button" className="btn-danger btn-sm" onClick={() => resolve.mutate({ id: r._id, body: { status: 'resolved', removeTarget: true } })}>{r.targetType === 'user' ? 'Ban user' : 'Remove content'}</button>}
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}

function Users() {
  const qc = useQueryClient();
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const { data, isPending } = useQuery({ queryKey: ['admin', 'users', dq], queryFn: () => adminApi.users({ q: dq, limit: 30 }) });
  const toggle = useMutation({
    mutationFn: ({ id, field }) => adminApi.toggleUser(id, field),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'users'] }),
    onError: (e) => toast.error(errMsg(e)),
  });
  return (
    <div className="space-y-3">
      <input className="input" placeholder="Search name, username, email, phone…" aria-label="Search users" value={q} onChange={(e) => setQ(e.target.value)} />
      {isPending && <div className="skeleton h-28" />}
      <ul className="space-y-2">
        {data?.items.map((u) => (
          <li key={u._id} className="card p-3 flex items-center gap-3 flex-wrap">
            <Avatar src={u.avatarUrl} name={u.fullName} />
            <div className="min-w-0 flex-1">
              <Link to={`/u/${u.username}`} className="font-semibold hover:underline">{u.fullName}</Link>
              <p className="text-xs text-ink-3 truncate">@{u.username} · {u.email || u.phone} {u.role === 'admin' && '· admin'}</p>
              <RoleBadge category={u.primaryCategory} label={u.roleTitle} className="mt-1" />
            </div>
            <div className="flex gap-1.5">
              <button type="button" className={`btn-sm btn ${u.isVerified ? 'bg-accent/20 text-accent' : 'btn-outline'}`} onClick={() => toggle.mutate({ id: u._id, field: 'verify' })}><BadgeCheck size={14} />{u.isVerified ? 'Verified' : 'Verify'}</button>
              <button type="button" className={`btn-sm btn ${u.isFeatured ? 'bg-warn/20 text-warn' : 'btn-outline'}`} onClick={() => toggle.mutate({ id: u._id, field: 'feature' })}><Star size={14} />{u.isFeatured ? 'Featured' : 'Feature'}</button>
              {u.role !== 'admin' && <button type="button" className={`btn-sm ${u.isBanned ? 'btn-outline' : 'btn-danger'}`} onClick={() => toggle.mutate({ id: u._id, field: 'ban' })}><Ban size={14} />{u.isBanned ? 'Unban' : 'Ban'}</button>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Stats() {
  const { data } = useQuery({ queryKey: ['admin', 'stats'], queryFn: adminApi.stats });
  const s = data?.stats;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {[['Users', s?.users], ['Posts', s?.posts], ['Services', s?.services], ['Jobs', s?.jobs], ['Open reports', s?.openReports]].map(([l, v]) => (
        <div key={l} className="card p-4"><p className="text-xs text-ink-3 uppercase tracking-wider">{l}</p><p className="mono text-3xl font-bold mt-1">{v ?? '—'}</p></div>
      ))}
    </div>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState('reports');
  return (
    <div>
      <PageHeader title="Admin" subtitle="Verify profiles, feature listings and moderate reported content." action={<ShieldCheck className="text-accent" />} />
      <div className="card p-1 flex gap-1 mb-4" role="tablist">{TABS.map((t) => <button key={t.k} role="tab" type="button" aria-selected={tab === t.k} onClick={() => setTab(t.k)} className={`flex-1 min-h-[40px] rounded-xl text-sm font-semibold ${tab === t.k ? 'bg-primary text-white' : 'text-ink-2'}`}>{t.l}</button>)}</div>
      {tab === 'reports' && <Reports />}
      {tab === 'users' && <Users />}
      {tab === 'stats' && <Stats />}
    </div>
  );
}

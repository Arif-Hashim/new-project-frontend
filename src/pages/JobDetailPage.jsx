import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Clock, FileX, MapPin, MessageCircle, Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobsApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';
import { JOB_TYPES, LOCATION_TYPES, RATE_UNIT_LABELS } from '../config/roleConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useStartChat } from '../hooks/useChat.js';
import { formatBudget, timeAgo } from '../utils/format.js';
import ApplicantManager from '../components/marketplace/ApplicantManager.jsx';
import ApplyModal from '../components/marketplace/ApplyModal.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import ConfirmModal from '../components/ui/ConfirmModal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import RoleBadge from '../components/ui/RoleBadge.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const startChat = useStartChat();
  const [applying, setApplying] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const { data, isPending, isError } = useQuery({ queryKey: ['job', id], queryFn: () => jobsApi.get(id) });

  const setStatus = useMutation({
    mutationFn: (status) => jobsApi.setStatus(id, status),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['job', id] }); qc.invalidateQueries({ queryKey: ['jobs'] }); toast.success('Job updated'); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: () => jobsApi.remove(id),
    onSuccess: () => { toast.success('Job deleted'); qc.invalidateQueries({ queryKey: ['jobs'] }); navigate('/jobs'); },
    onError: (e) => toast.error(errMsg(e)),
  });

  if (isPending) return <div className="space-y-4"><div className="skeleton h-64" /><div className="skeleton h-32" /></div>;
  if (isError) return <EmptyState icon={FileX} title="Job not found" action={<Link to="/jobs" className="btn-primary">Browse jobs</Link>} />;

  const { job, myApplication } = data;
  const own = String(job.posterId) === String(user._id);
  const canManage = own || isAdmin;
  const poster = job.poster || {};
  const loc = LOCATION_TYPES.find((l) => l.value === job.locationType)?.label;
  const type = JOB_TYPES.find((t) => t.value === job.jobType)?.label;

  return (
    <div className="space-y-4">
      <Link to="/jobs" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink"><ArrowLeft size={16} />All jobs</Link>

      <section className="card p-5 space-y-4">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl md:text-2xl font-bold leading-snug">{job.title}</h1>
          <span className={`chip shrink-0 ${job.status === 'open' ? 'bg-success/15 text-success border-success/30' : 'bg-danger/15 text-danger border-danger/30'}`}>{job.status === 'open' ? 'Open' : 'Closed'}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="chip bg-success/10 text-success border-success/30 mono">{formatBudget(job)} {job.rateUnit !== 'fixed' ? RATE_UNIT_LABELS[job.rateUnit] : ''}</span>
          <span className="chip bg-sky-500/15 text-sky-400 border-sky-500/30"><MapPin size={11} />{job.locationType === 'remote' ? 'Remote' : `${job.city || loc}${job.area ? `, ${job.area}` : ''}`}</span>
          <span className="chip-muted">{type}</span>
          {job.educationLevel && <span className="chip-muted">{job.educationLevel}</span>}
        </div>
        <p className="text-xs text-ink-3 flex flex-wrap gap-4">
          <span className="inline-flex items-center gap-1"><Clock size={12} />Posted {timeAgo(job.createdAt)}</span>
          {job.deadline && <span className="inline-flex items-center gap-1"><Calendar size={12} />Deadline {new Date(job.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
          <span>{job.applicationsCount} applicant{job.applicationsCount === 1 ? '' : 's'}</span>
        </p>
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-ink-2">{job.description}</p>
        {job.requiredSkills?.length > 0 && <div className="flex flex-wrap gap-1.5">{job.requiredSkills.map((s) => <span key={s} className="chip-muted">{s}</span>)}</div>}

        <div className="flex items-center gap-3 pt-4 border-t border-line">
          <Link to={`/u/${poster.username}`}><Avatar src={poster.avatarUrl} name={poster.fullName} size="md" status={poster.availabilityStatus} /></Link>
          <div className="min-w-0 flex-1"><Link to={`/u/${poster.username}`} className="font-semibold hover:underline">{poster.fullName}</Link><div className="mt-0.5"><RoleBadge category={poster.primaryCategory} label={poster.roleTitle} /></div></div>
          {!own && <button type="button" className="btn-outline btn-sm" onClick={() => startChat.mutate({ userId: poster._id })}><MessageCircle size={14} />Message</button>}
        </div>

        {!own && (
          <div>
            {myApplication ? (
              <div className="flex items-center gap-2 text-sm">You applied <StatusBadge status={myApplication.status} /></div>
            ) : job.status === 'open' ? (
              <button type="button" className="btn-primary w-full sm:w-auto" onClick={() => setApplying(true)}><Send size={15} />Apply now</button>
            ) : <p className="text-sm text-ink-3">This job is no longer accepting applications.</p>}
          </div>
        )}
        {canManage && (
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-outline" disabled={setStatus.isPending} onClick={() => setStatus.mutate(job.status === 'open' ? 'closed' : 'open')}>{job.status === 'open' ? 'Close job' : 'Reopen job'}</button>
            <button type="button" className="btn-danger" onClick={() => setConfirming(true)}><Trash2 size={15} />Delete</button>
          </div>
        )}
      </section>

      {canManage && (
        <section>
          <h2 className="font-semibold text-lg mb-3">Applicants</h2>
          <ApplicantManager jobId={job._id} />
        </section>
      )}

      {applying && <ApplyModal job={job} open={applying} onClose={() => setApplying(false)} />}
      <ConfirmModal open={confirming} onClose={() => setConfirming(false)} title="Delete job?" text="The job and all its applications will be removed." confirmLabel="Delete" loading={remove.isPending} onConfirm={() => remove.mutate()} />
    </div>
  );
}

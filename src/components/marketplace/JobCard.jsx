import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, MapPin, Send, Users } from 'lucide-react';
import { JOB_TYPES, LOCATION_TYPES, getCategory } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatBudget, timeAgo } from '../../utils/format.js';
import ApplyModal from './ApplyModal.jsx';

export default function JobCard({ job }) {
  const { user } = useAuth();
  const [applying, setApplying] = useState(false);
  const own = String(job.posterId) === String(user._id);
  const loc = LOCATION_TYPES.find((l) => l.value === job.locationType)?.label;
  const type = JOB_TYPES.find((t) => t.value === job.jobType)?.label;
  const cat = getCategory(job.category);
  const urgent = job.jobType === 'daily_task';

  return (
    <article className="card card-hover p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <Link to={`/jobs/${job._id}`} className="font-semibold text-[17px] leading-snug hover:text-blue-300">{job.title}</Link>
        <span className={`chip shrink-0 ${job.status === 'open' ? 'bg-success/15 text-success border-success/30' : 'bg-danger/15 text-danger border-danger/30'}`}>{job.status === 'open' ? 'Open' : 'Closed'}</span>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="chip bg-sky-500/15 text-sky-400 border-sky-500/30"><MapPin size={11} />{job.locationType === 'remote' ? 'Remote' : job.city || loc}</span>
        <span className="chip bg-success/10 text-success border-success/30 mono">{formatBudget(job)}</span>
        <span className={`chip ${urgent ? 'bg-danger/15 text-danger border-danger/30' : 'chip-muted'}`}>{type}</span>
        {cat && <span className={`chip ${cat.badge}`}>{cat.short}</span>}
        {job.educationLevel && <span className="chip-muted">{job.educationLevel}</span>}
      </div>

      <p className="text-sm text-ink-2 line-clamp-2">{job.description}</p>
      {job.requiredSkills?.length > 0 && (
        <div className="flex flex-wrap gap-1.5">{job.requiredSkills.slice(0, 5).map((s) => <span key={s} className="chip-muted">{s}</span>)}</div>
      )}

      <div className="flex items-center justify-between gap-3 pt-1">
        <p className="text-xs text-ink-3 flex items-center gap-3">
          <span className="inline-flex items-center gap-1"><Clock size={12} />{timeAgo(job.createdAt)}</span>
          <span className="inline-flex items-center gap-1"><Users size={12} />{job.applicationsCount}</span>
          <span className="hidden sm:inline truncate">by {job.poster?.fullName}</span>
        </p>
        {own
          ? <Link to={`/jobs/${job._id}`} className="btn-outline btn-sm">Manage</Link>
          : job.status === 'open' && <button type="button" className="btn-primary btn-sm" onClick={() => setApplying(true)}><Send size={13} />Quick Apply</button>}
      </div>
      {applying && <ApplyModal job={job} open={applying} onClose={() => setApplying(false)} />}
    </article>
  );
}

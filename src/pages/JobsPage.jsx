import { Link } from 'react-router-dom';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Briefcase, Plus, Search } from 'lucide-react';
import { jobsApi } from '../api/marketplaceApi.js';
import { CATEGORY_LIST, EDUCATION_LEVELS, JOB_TYPES, LOCATION_TYPES, RATE_UNIT_LABELS } from '../config/roleConfig.js';
import useQueryFilters from '../hooks/useQueryFilters.js';
import useDebouncedFilter from '../hooks/useDebouncedFilter.js';
import { formatMoney, timeAgo } from '../utils/format.js';
import JobCard from '../components/marketplace/JobCard.jsx';
import MarketTabs from '../components/marketplace/MarketTabs.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { JobSkeleton } from '../components/ui/Skeletons.jsx';
import StatusBadge from '../components/ui/StatusBadge.jsx';

const VIEWS = [{ k: 'browse', l: 'Browse' }, { k: 'posted', l: 'My jobs' }, { k: 'applied', l: 'My applications' }];

export default function JobsPage() {
  const [filters, setFilter] = useQueryFilters(['q', 'category', 'educationLevel', 'locationType', 'city', 'jobType', 'view']);
  const [q, setQ] = useDebouncedFilter(filters.q, (v) => setFilter({ q: v }));
  const [city, setCity] = useDebouncedFilter(filters.city, (v) => setFilter({ city: v }));
  const view = filters.view || 'browse';

  const list = useInfiniteQuery({
    queryKey: ['jobs', view, filters],
    queryFn: ({ pageParam }) => {
      const { view: _v, ...rest } = filters;
      return jobsApi.list({ ...rest, ...(view === 'posted' ? { mine: 'true' } : {}), page: pageParam, limit: 10 });
    },
    initialPageParam: 1,
    getNextPageParam: (l) => (l.hasMore ? l.page + 1 : undefined),
    enabled: view !== 'applied',
  });
  const apps = useQuery({ queryKey: ['my-applications'], queryFn: jobsApi.myApplications, enabled: view === 'applied' });
  const jobs = list.data?.pages.flatMap((p) => p.items) || [];

  return (
    <div>
      <MarketTabs />
      <PageHeader title="Jobs & Tasks" subtitle="Remote gigs, local tasks and full-time roles — apply in one tap."
        action={<Link to="/jobs/new" className="btn-primary shrink-0"><Plus size={16} /><span className="hidden sm:inline">Post a job</span></Link>} />

      <div className="card p-1 flex gap-1 mb-4" role="tablist" aria-label="Job views">
        {VIEWS.map((v) => (
          <button key={v.k} role="tab" type="button" aria-selected={view === v.k} onClick={() => setFilter({ view: v.k === 'browse' ? '' : v.k })}
            className={`flex-1 min-h-[40px] rounded-xl text-sm font-semibold transition ${view === v.k ? 'bg-primary text-white' : 'text-ink-2 hover:text-ink'}`}>{v.l}</button>
        ))}
      </div>

      {view === 'browse' && (
        <div className="card p-4 mb-4 grid sm:grid-cols-3 gap-3">
          <div className="relative sm:col-span-3">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input className="input pl-10" aria-label="Search jobs" placeholder="Search jobs, skills…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" aria-label="Category" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })}><option value="">All categories</option>{CATEGORY_LIST.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
          <select className="input" aria-label="Location type" value={filters.locationType} onChange={(e) => setFilter({ locationType: e.target.value })}><option value="">Remote / On-site</option>{LOCATION_TYPES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}</select>
          <select className="input" aria-label="Job type" value={filters.jobType} onChange={(e) => setFilter({ jobType: e.target.value })}><option value="">Any type</option>{JOB_TYPES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}</select>
          <select className="input" aria-label="Required level" value={filters.educationLevel} onChange={(e) => setFilter({ educationLevel: e.target.value })}><option value="">Any level</option>{EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}</select>
          <input className="input sm:col-span-2" aria-label="City" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
      )}

      {view !== 'applied' && (
        <div className="space-y-4">
          {list.isPending && [0, 1, 2].map((i) => <JobSkeleton key={i} />)}
          {jobs.map((j) => <JobCard key={j._id} job={j} />)}
          {list.isSuccess && jobs.length === 0 && (
            <EmptyState icon={Briefcase} title={view === 'posted' ? "You haven't posted a job" : 'No jobs match'} text={view === 'posted' ? 'Post a job or local task and get applications.' : 'Try clearing filters or post your own task.'}
              action={<Link to="/jobs/new" className="btn-primary">Post a job</Link>} />
          )}
          <LoadMore hasNextPage={list.hasNextPage} isFetching={list.isFetchingNextPage} onLoad={list.fetchNextPage} />
        </div>
      )}

      {view === 'applied' && (
        <div className="space-y-3">
          {apps.isPending && [0, 1].map((i) => <JobSkeleton key={i} />)}
          {apps.data?.items.length === 0 && <EmptyState icon={Briefcase} title="No applications yet" text="Jobs you apply to will be tracked here." action={<button className="btn-primary" onClick={() => setFilter({ view: '' })}>Browse jobs</button>} />}
          {apps.data?.items.map((a) => (
            <Link key={a._id} to={`/jobs/${a.job?._id}`} className="card card-hover p-4 flex items-center gap-3 justify-between">
              <div className="min-w-0">
                <p className="font-semibold truncate">{a.job?.title || 'Job removed'}</p>
                <p className="text-xs text-ink-3 mt-0.5">Applied {timeAgo(a.createdAt)}{a.proposedRate != null && <> · <span className="mono">{formatMoney(a.proposedRate)}</span> {RATE_UNIT_LABELS[a.rateUnit] || ''}</>}</p>
              </div>
              <StatusBadge status={a.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

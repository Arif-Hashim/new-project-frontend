import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, SlidersHorizontal } from 'lucide-react';
import { CATEGORY_LIST, CITIES } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { usersApi } from '../../api/usersApi.js';
import { jobsApi } from '../../api/marketplaceApi.js';
import { formatBudget, timeAgo } from '../../utils/format.js';
import Avatar from '../ui/Avatar.jsx';
import Rating from '../ui/Rating.jsx';
import RoleBadge from '../ui/RoleBadge.jsx';

function QuickFilter({ defaultCity }) {
  const navigate = useNavigate();
  const [city, setCity] = useState(defaultCity || '');
  const [category, setCategory] = useState('');
  const go = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (city) p.set('city', city);
    if (category) p.set('category', category);
    navigate(`/explore?${p}`);
  };
  return (
    <form onSubmit={go} className="card p-4 space-y-3">
      <h3 className="font-semibold text-sm flex items-center gap-2"><SlidersHorizontal size={15} />Quick filter</h3>
      <input className="input" list="cities" value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" aria-label="City" />
      <datalist id="cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
      <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Role category">
        <option value="">All roles</option>
        {CATEGORY_LIST.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
      </select>
      <button className="btn-primary w-full">Find talent</button>
    </form>
  );
}

export default function RightSidebar() {
  const { user } = useAuth();
  const top = useQuery({
    queryKey: ['users', 'top-near', user.city],
    queryFn: () => usersApi.list({ city: user.city, availableOnly: true, limit: 4 }),
    select: (d) => d.items.filter((u) => u._id !== user._id),
  });
  const urgent = useQuery({
    queryKey: ['jobs', 'urgent', user.city],
    queryFn: () => jobsApi.list({ city: user.city, jobType: 'daily_task', limit: 4 }),
    select: (d) => d.items,
  });

  return (
    <div className="space-y-4">
      <QuickFilter defaultCity={user.city} />

      <section className="card p-4" aria-label="Top rated near you">
        <h3 className="font-semibold text-sm mb-3">Top rated near you</h3>
        {top.isPending && <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-12" />)}</div>}
        {top.data?.length === 0 && <p className="text-sm text-ink-3">No one available in {user.city} yet.</p>}
        <ul className="space-y-1">
          {top.data?.map((u) => (
            <li key={u._id}>
              <Link to={`/u/${u.username}`} className="flex items-center gap-3 p-2 -mx-2 rounded-xl hover:bg-surface-hover">
                <Avatar src={u.avatarUrl} name={u.fullName} size="md" status={u.availabilityStatus} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{u.fullName}</p>
                  <RoleBadge category={u.primaryCategory} label={u.roleTitle} className="!text-[10px] !py-0.5" />
                </div>
                <Rating value={u.ratingAvg} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="card p-4" aria-label="Urgent local tasks">
        <h3 className="font-semibold text-sm mb-3 flex items-center gap-2"><AlertTriangle size={15} className="text-danger" />Urgent local tasks</h3>
        {urgent.data?.length === 0 && <p className="text-sm text-ink-3">No daily tasks posted in {user.city}.</p>}
        <ul className="space-y-3">
          {urgent.data?.map((j) => (
            <li key={j._id}>
              <Link to={`/jobs/${j._id}`} className="block hover:text-blue-300">
                <p className="text-sm font-medium line-clamp-1">{j.title}</p>
                <p className="text-xs text-ink-3 mt-0.5"><span className="mono text-success">{formatBudget(j)}</span> · {timeAgo(j.createdAt)}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

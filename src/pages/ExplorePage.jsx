import { useInfiniteQuery } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { CATEGORY_CONFIG, CATEGORY_LIST, EDUCATION_LEVELS } from '../config/roleConfig.js';
import { usersApi } from '../api/usersApi.js';
import useQueryFilters from '../hooks/useQueryFilters.js';
import useDebouncedFilter from '../hooks/useDebouncedFilter.js';
import UserCard from '../components/profile/UserCard.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { UserCardSkeleton } from '../components/ui/Skeletons.jsx';
import ToggleChips from '../components/ui/ToggleChips.jsx';

export default function ExplorePage() {
  const [filters, setFilter] = useQueryFilters(['q', 'category', 'roleTitle', 'educationLevel', 'city', 'availableOnly']);
  const [q, setQ] = useDebouncedFilter(filters.q, (v) => setFilter({ q: v }));
  const [city, setCity] = useDebouncedFilter(filters.city, (v) => setFilter({ city: v }));
  const cfg = CATEGORY_CONFIG[filters.category];

  const query = useInfiniteQuery({
    queryKey: ['users', filters],
    queryFn: ({ pageParam }) => usersApi.list({ ...filters, page: pageParam, limit: 12 }),
    initialPageParam: 1,
    getNextPageParam: (l) => (l.hasMore ? l.page + 1 : undefined),
  });
  const users = query.data?.pages.flatMap((p) => p.items) || [];

  return (
    <div>
      <PageHeader title="Explore talent" subtitle="Developers, tutors, tradespeople, farmers and more — filter by role and city." />
      <div className="card p-4 mb-4 space-y-3">
        <div className="grid sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input className="input pl-10" aria-label="Search people" placeholder="Search name, skill, subject…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" aria-label="Category" value={filters.category} onChange={(e) => setFilter({ category: e.target.value, roleTitle: '', educationLevel: '' })}>
            <option value="">All categories</option>{CATEGORY_LIST.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <input className="input" aria-label="City" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        {cfg && cfg.roles.length > 1 && (
          <ToggleChips options={['All', ...cfg.roles].map((r) => ({ value: r === 'All' ? '' : r, label: r }))} value={filters.roleTitle} onChange={(v) => setFilter({ roleTitle: v })} />
        )}
        {filters.category === 'education' && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-ink-3">Level:</span>
            <ToggleChips options={[{ value: '', label: 'Any' }, ...EDUCATION_LEVELS.map((l) => ({ value: l, label: l }))]} value={filters.educationLevel} onChange={(v) => setFilter({ educationLevel: v })} />
          </div>
        )}
        <label className="inline-flex items-center gap-2 text-sm cursor-pointer min-h-[36px]">
          <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={filters.availableOnly === 'true'} onChange={(e) => setFilter({ availableOnly: e.target.checked ? 'true' : '' })} />
          Available now only
        </label>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {query.isPending && Array.from({ length: 6 }).map((_, i) => <UserCardSkeleton key={i} />)}
        {users.map((u) => <UserCard key={u._id} user={u} />)}
      </div>
      {query.isSuccess && users.length === 0 && <EmptyState icon={Users} title="No one found" text="Try removing a filter or searching a nearby city." />}
      <LoadMore hasNextPage={query.hasNextPage} isFetching={query.isFetchingNextPage} onLoad={query.fetchNextPage} />
    </div>
  );
}

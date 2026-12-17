import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';
import { CATEGORY_LIST, PRICE_UNITS } from '../config/roleConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import useQueryFilters from '../hooks/useQueryFilters.js';
import useDebouncedFilter from '../hooks/useDebouncedFilter.js';
import MarketTabs from '../components/marketplace/MarketTabs.jsx';
import ServiceCard from '../components/marketplace/ServiceCard.jsx';
import ConfirmModal from '../components/ui/ConfirmModal.jsx';
import EmptyState from '../components/ui/EmptyState.jsx';
import LoadMore from '../components/ui/LoadMore.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import { ServiceSkeleton } from '../components/ui/Skeletons.jsx';

export default function ServicesPage() {
  const { isClient } = useAuth();
  const qc = useQueryClient();
  const [filters, setFilter] = useQueryFilters(['q', 'category', 'city', 'minPrice', 'maxPrice', 'priceUnit', 'mine']);
  const [q, setQ] = useDebouncedFilter(filters.q, (v) => setFilter({ q: v }));
  const [city, setCity] = useDebouncedFilter(filters.city, (v) => setFilter({ city: v }));
  const [min, setMin] = useDebouncedFilter(filters.minPrice, (v) => setFilter({ minPrice: v }));
  const [max, setMax] = useDebouncedFilter(filters.maxPrice, (v) => setFilter({ maxPrice: v }));
  const [toDelete, setToDelete] = useState(null);
  const mine = filters.mine === 'true';

  const query = useInfiniteQuery({
    queryKey: ['services', filters],
    queryFn: ({ pageParam }) => servicesApi.list({ ...filters, page: pageParam, limit: 12 }),
    initialPageParam: 1,
    getNextPageParam: (l) => (l.hasMore ? l.page + 1 : undefined),
  });
  const items = query.data?.pages.flatMap((p) => p.items) || [];
  const refresh = () => qc.invalidateQueries({ queryKey: ['services'] });

  const toggle = useMutation({
    mutationFn: (s) => servicesApi.update(s._id, { isActive: !s.isActive }),
    onSuccess: (_r, s) => { toast.success(s.isActive ? 'Service paused' : 'Service is live again'); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  const remove = useMutation({
    mutationFn: (s) => servicesApi.remove(s._id),
    onSuccess: () => { toast.success('Service deleted'); setToDelete(null); refresh(); },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <div>
      <MarketTabs />
      <PageHeader
        title={mine ? 'My services' : 'Services & Gigs'}
        subtitle={mine ? 'Edit, pause or remove your listings.' : 'Hire skilled people for fixed-price gigs, hourly work or local visits.'}
        action={!isClient && <Link to="/services/new" className="btn-primary shrink-0"><Plus size={16} /><span className="hidden sm:inline">New service</span></Link>}
      />
      <div className="card p-4 mb-4 space-y-3">
        <div className="grid sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3" />
            <input className="input pl-10" aria-label="Search services" placeholder="Search services…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" aria-label="Role category" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })}>
            <option value="">All roles</option>{CATEGORY_LIST.filter((c) => c.key !== 'client').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <input className="input" aria-label="City" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-center">
          <input type="number" min="0" className="input mono" aria-label="Minimum price" placeholder="Min PKR" value={min} onChange={(e) => setMin(e.target.value)} />
          <input type="number" min="0" className="input mono" aria-label="Maximum price" placeholder="Max PKR" value={max} onChange={(e) => setMax(e.target.value)} />
          <select className="input" aria-label="Price unit" value={filters.priceUnit} onChange={(e) => setFilter({ priceUnit: e.target.value })}>
            <option value="">Any pricing</option>{PRICE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}
          </select>
          {!isClient && (
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer min-h-[44px]">
              <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={mine} onChange={(e) => setFilter({ mine: e.target.checked ? 'true' : '' })} />My services
            </label>
          )}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {query.isPending && Array.from({ length: 4 }).map((_, i) => <ServiceSkeleton key={i} />)}
        {items.map((s) => <ServiceCard key={s._id} service={s} manage={mine} onTogglePause={toggle.mutate} onDelete={setToDelete} />)}
      </div>
      {query.isSuccess && items.length === 0 && (
        <EmptyState icon={ShoppingBag} title={mine ? "You haven't listed a service" : 'No services found'} text={mine ? 'Create your first listing to start getting inquiries.' : 'Try different filters or a nearby city.'}
          action={!isClient && <Link to="/services/new" className="btn-primary">Create a service</Link>} />
      )}
      <LoadMore hasNextPage={query.hasNextPage} isFetching={query.isFetchingNextPage} onLoad={query.fetchNextPage} />
      <ConfirmModal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Delete service?" text={`"${toDelete?.title}" will be removed permanently.`} confirmLabel="Delete" loading={remove.isPending} onConfirm={() => remove.mutate(toDelete)} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { CATEGORY_LIST, EDUCATION_LEVELS, POST_TYPES } from '../../config/roleConfig.js';
import useDebounce from '../../hooks/useDebounce.js';

const TABS = [{ v: 'all', l: 'All Feed' }, { v: 'role', l: 'My Role' }, { v: 'local', l: 'Local / Nearby' }];

export default function FilterBar({ filters, setFilter }) {
  const [open, setOpen] = useState(false);
  const [city, setCity] = useState(filters.city);
  const debounced = useDebounce(city, 450);
  useEffect(() => { if (debounced !== filters.city) setFilter({ city: debounced }); }, [debounced]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setCity(filters.city); }, [filters.city]);

  const tab = filters.tab || 'all';
  const active = ['category', 'educationLevel', 'city', 'postType'].filter((k) => filters[k]).length;

  return (
    <div className="card p-2">
      <div className="flex items-center gap-1">
        <div className="flex flex-1 gap-1" role="tablist" aria-label="Feed tabs">
          {TABS.map((t) => (
            <button key={t.v} type="button" role="tab" aria-selected={tab === t.v} onClick={() => setFilter({ tab: t.v === 'all' ? '' : t.v })}
              className={`flex-1 min-h-[40px] rounded-xl text-sm font-semibold transition ${tab === t.v ? 'bg-primary text-white' : 'text-ink-2 hover:bg-elevated'}`}>{t.l}</button>
          ))}
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label="Filters" className="relative h-10 w-10 flex items-center justify-center rounded-xl text-ink-2 hover:bg-elevated">
          <SlidersHorizontal size={18} />
          {active > 0 && <span className="absolute -top-0.5 -right-0.5 h-4 min-w-[16px] px-1 rounded-full bg-primary text-[10px] font-bold flex items-center justify-center">{active}</span>}
        </button>
      </div>
      {open && (
        <div className="grid grid-cols-2 gap-2 p-2 pt-3">
          <select className="input" aria-label="Role" value={filters.category} onChange={(e) => setFilter({ category: e.target.value })}>
            <option value="">All roles</option>{CATEGORY_LIST.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <select className="input" aria-label="Post type" value={filters.postType} onChange={(e) => setFilter({ postType: e.target.value })}>
            <option value="">All post types</option>{POST_TYPES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </select>
          <select className="input" aria-label="Education level" value={filters.educationLevel} onChange={(e) => setFilter({ educationLevel: e.target.value })}>
            <option value="">Any education level</option>{EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}
          </select>
          <input className="input" aria-label="City" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
        </div>
      )}
    </div>
  );
}

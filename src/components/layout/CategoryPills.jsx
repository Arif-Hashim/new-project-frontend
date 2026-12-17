import { useSearchParams } from 'react-router-dom';
import { CATEGORY_LIST } from '../../config/roleConfig.js';

export default function CategoryPills() {
  const [sp, setSp] = useSearchParams();
  const active = sp.get('category') || '';
  const set = (key) => {
    const next = new URLSearchParams(sp);
    key ? next.set('category', key) : next.delete('category');
    setSp(next, { replace: true });
  };
  const pill = (on) => `shrink-0 min-h-[36px] px-4 rounded-full text-sm font-medium border transition ${on ? 'bg-primary border-primary text-white' : 'bg-surface border-line-strong text-ink-2'}`;
  return (
    <div className="sticky top-16 z-20 bg-bg/90 backdrop-blur-md border-b border-line">
      <div className="flex gap-2 overflow-x-auto scrollbar-hide px-3 py-2.5" role="tablist" aria-label="Role categories">
        <button type="button" role="tab" aria-selected={!active} className={pill(!active)} onClick={() => set('')}>All</button>
        {CATEGORY_LIST.map((c) => (
          <button key={c.key} type="button" role="tab" aria-selected={active === c.key} className={pill(active === c.key)} onClick={() => set(c.key)}>{c.short}</button>
        ))}
      </div>
    </div>
  );
}

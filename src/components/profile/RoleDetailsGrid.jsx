import { CATEGORY_CONFIG, RATE_UNIT_LABELS } from '../../config/roleConfig.js';
import { formatMoney } from '../../utils/format.js';

const LABEL_OVERRIDE = { rateAmount: 'Rate', feeAmount: 'Fee' };
const isEmpty = (v) => v === '' || v == null || (Array.isArray(v) && v.length === 0);

/** Role-adaptive key/value cards: subjects & levels for tutors, stack & portfolio for devs, rates & areas for trades… */
export default function RoleDetailsGrid({ user }) {
  const cfg = CATEGORY_CONFIG[user.primaryCategory];
  const d = user.roleDetails || {};
  if (!cfg) return null;

  const items = cfg.fields
    .filter((f) => !f.name.endsWith('Unit'))
    .map((f) => ({ f, v: d[f.name] }))
    .filter(({ f, v }) => f.type === 'boolean' || !isEmpty(v));

  if (!items.length) return <p className="text-sm text-ink-3 card p-5">No role details added yet.</p>;

  const render = (f, v) => {
    if (f.type === 'tags' || f.type === 'multiselect') {
      return (
        <div className="flex flex-wrap gap-1.5">
          {v.map((t) => f.isUrl
            ? <a key={t} href={t} target="_blank" rel="noopener noreferrer" className="chip bg-primary/15 border-primary/30 text-blue-300 hover:underline max-w-full"><span className="truncate">{t.replace(/^https?:\/\//, '')}</span></a>
            : <span key={t} className="chip-muted">{t}</span>)}
        </div>
      );
    }
    if (f.type === 'boolean') return <span className={`chip ${v ? 'bg-success/15 text-success border-success/30' : 'chip-muted'}`}>{v ? 'Yes' : 'No'}</span>;
    if (f.name.endsWith('Amount')) {
      const unit = RATE_UNIT_LABELS[d[f.name.replace('Amount', 'Unit')]] || '';
      return <p className="mono font-semibold text-success">{formatMoney(v)} <span className="text-ink-3 font-normal text-xs">{unit}</span></p>;
    }
    if (f.name === 'experienceYears') return <p className="mono font-semibold">{v} {Number(v) === 1 ? 'year' : 'years'}</p>;
    return <p className="text-sm">{v}</p>;
  };

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {items.map(({ f, v }) => (
        <div key={f.name} className={`card p-4 ${f.type === 'tags' || f.type === 'multiselect' ? 'sm:col-span-2' : ''}`}>
          <p className="text-[11px] uppercase tracking-wider text-ink-3 font-semibold mb-2">{LABEL_OVERRIDE[f.name] || f.label}</p>
          {render(f, v)}
        </div>
      ))}
    </div>
  );
}

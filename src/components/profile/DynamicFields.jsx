import { CATEGORY_CONFIG } from '../../config/roleConfig.js';
import Field from '../ui/Field.jsx';
import TagInput from '../ui/TagInput.jsx';
import ToggleChips from '../ui/ToggleChips.jsx';

/** Renders the role-specific inputs for a category from ROLE_CONFIG. Used by signup step 3 and edit profile. */
export default function DynamicFields({ category, value, onChange, errors = {} }) {
  const cfg = CATEGORY_CONFIG[category];
  if (!cfg) return null;
  const set = (name, v) => onChange({ ...value, [name]: v });

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {cfg.fields.map((f) => {
        const span = f.type === 'tags' || f.type === 'multiselect' || f.type === 'text' ? 'sm:col-span-2' : '';
        const v = value[f.name];
        let control;
        if (f.type === 'tags') control = <TagInput value={v || []} onChange={(x) => set(f.name, x)} placeholder={f.placeholder} />;
        else if (f.type === 'multiselect') control = <ToggleChips multiple options={f.options} value={v || []} onChange={(x) => set(f.name, x)} />;
        else if (f.type === 'select') {
          control = (
            <select className="input" value={v || ''} onChange={(e) => set(f.name, e.target.value)}>
              <option value="">Select…</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          );
        } else if (f.type === 'boolean') {
          return (
            <label key={f.name} className={`flex items-center gap-3 min-h-[44px] px-3 rounded-xl border border-line-strong bg-bg cursor-pointer ${span}`}>
              <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={Boolean(v)} onChange={(e) => set(f.name, e.target.checked)} />
              <span className="text-sm">{f.label}</span>
            </label>
          );
        } else if (f.type === 'number') control = <input type="number" min="0" className="input mono" value={v ?? ''} onChange={(e) => set(f.name, e.target.value)} />;
        else control = <input className="input" value={v || ''} onChange={(e) => set(f.name, e.target.value)} placeholder={f.placeholder} />;
        return <Field key={f.name} label={f.label} required={f.required} error={errors[f.name]} className={span}>{control}</Field>;
      })}
    </div>
  );
}

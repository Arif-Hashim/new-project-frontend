/** Pill selector. multiple=true → array value; otherwise a single string value. */
export default function ToggleChips({ options, value, onChange, multiple = false, className = '' }) {
  const opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
  const isOn = (v) => (multiple ? value?.includes(v) : value === v);
  const toggle = (v) => {
    if (multiple) onChange(isOn(v) ? value.filter((x) => x !== v) : [...(value || []), v]);
    else onChange(v);
  };
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role={multiple ? 'group' : 'radiogroup'}>
      {opts.map((o) => (
        <button
          key={o.value} type="button" onClick={() => toggle(o.value)} aria-pressed={isOn(o.value)}
          className={`min-h-[40px] px-3.5 rounded-full text-sm font-medium border transition ${
            isOn(o.value) ? 'bg-primary border-primary text-white' : 'bg-bg border-line-strong text-ink-2 hover:text-ink hover:border-ink-3'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

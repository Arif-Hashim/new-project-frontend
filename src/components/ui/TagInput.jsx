import { useState } from 'react';
import { X } from 'lucide-react';

export default function TagInput({ value = [], onChange, placeholder }) {
  const [text, setText] = useState('');
  const add = (raw) => {
    const items = raw.split(',').map((s) => s.trim()).filter(Boolean);
    if (!items.length) return;
    onChange([...new Set([...value, ...items])]);
    setText('');
  };
  return (
    <div className="input flex flex-wrap items-center gap-1.5 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary">
      {value.map((t) => (
        <span key={t} className="chip bg-primary/15 border-primary/30 text-blue-300">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove ${t}`}><X size={12} /></button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text); }
          else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
        }}
        onBlur={() => add(text)}
        placeholder={value.length ? '' : placeholder}
        className="flex-1 min-w-[120px] bg-transparent outline-none text-sm py-1 placeholder:text-ink-3"
      />
    </div>
  );
}

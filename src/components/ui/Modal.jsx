import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

/** Accessible modal. variant: 'center' (bottom-sheet on mobile) | 'drawer' (slide-over). */
export default function Modal({ open, onClose, title, children, footer, variant = 'center', size = 'max-w-lg' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);

  if (!open) return null;
  const drawer = variant === 'drawer';
  return createPortal(
    <div className={`fixed inset-0 z-50 flex ${drawer ? 'justify-end' : 'items-end sm:items-center justify-center'}`} role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-elevated border border-line-strong shadow-2xl flex flex-col w-full ${drawer ? 'max-w-md h-full sm:rounded-l-2xl' : `${size} max-h-[92vh] rounded-t-2xl sm:rounded-2xl`}`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-line-strong shrink-0">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 -mr-2 rounded-lg text-ink-2 hover:bg-surface hover:text-ink"><X size={18} /></button>
        </div>
        <div className="p-5 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-line-strong shrink-0">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}

export default function Field({ label, error, hint, required, children, className = '' }) {
  return (
    <div className={className}>
      {label && <label className="label">{label}{required && <span className="text-danger"> *</span>}</label>}
      {children}
      {hint && !error && <p className="text-xs text-ink-3 mt-1">{hint}</p>}
      {error && <p className="text-xs text-danger mt-1" role="alert">{error}</p>}
    </div>
  );
}

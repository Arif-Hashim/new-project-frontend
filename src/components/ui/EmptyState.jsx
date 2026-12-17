export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="card flex flex-col items-center text-center px-6 py-12">
      {Icon && <div className="h-14 w-14 rounded-2xl bg-elevated flex items-center justify-center mb-4 text-ink-2"><Icon size={26} /></div>}
      <h3 className="font-semibold text-lg">{title}</h3>
      {text && <p className="text-sm text-ink-2 mt-1 max-w-sm">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

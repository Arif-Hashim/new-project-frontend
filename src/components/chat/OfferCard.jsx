import { Link } from 'react-router-dom';
import { Briefcase, ShoppingBag } from 'lucide-react';

export default function OfferCard({ offer, mine }) {
  const isService = offer.kind === 'service_offer';
  const Icon = isService ? ShoppingBag : Briefcase;
  const href = offer.referenceId ? (isService ? `/services/${offer.referenceId}` : `/jobs/${offer.referenceId}`) : null;
  const body = (
    <div className={`rounded-xl border p-3 min-w-[220px] ${mine ? 'bg-blue-950/60 border-blue-400/30' : 'bg-bg border-line-strong'}`}>
      <p className="text-[11px] uppercase tracking-wider font-semibold flex items-center gap-1.5 text-accent"><Icon size={12} />{isService ? 'Service offer' : 'Job inquiry'}</p>
      <p className="font-semibold mt-1 leading-snug">{offer.title}</p>
      {offer.priceOrBudget && <p className="mono text-success font-semibold mt-1 text-sm">{offer.priceOrBudget}</p>}
      {offer.note && <p className="text-xs text-ink-2 mt-1.5">{offer.note}</p>}
      {href && <p className="text-xs text-blue-300 mt-2 underline">View details</p>}
    </div>
  );
  return href ? <Link to={href} className="block">{body}</Link> : body;
}

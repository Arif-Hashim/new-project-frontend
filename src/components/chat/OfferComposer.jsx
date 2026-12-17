import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { jobsApi, servicesApi } from '../../api/marketplaceApi.js';
import { RATE_UNIT_LABELS } from '../../config/roleConfig.js';
import { formatBudget, formatMoney } from '../../utils/format.js';
import Field from '../ui/Field.jsx';
import Modal from '../ui/Modal.jsx';
import ToggleChips from '../ui/ToggleChips.jsx';

/** Builds a structured Service Offer / Job Inquiry card to attach to a chat message. */
export default function OfferComposer({ open, onClose, onAttach }) {
  const [kind, setKind] = useState('service_offer');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [note, setNote] = useState('');
  const [ref, setRef] = useState('');

  const services = useQuery({ queryKey: ['services', 'mine-picker'], queryFn: () => servicesApi.list({ mine: 'true', limit: 50 }), enabled: open && kind === 'service_offer' });
  const jobs = useQuery({ queryKey: ['jobs', 'mine-picker'], queryFn: () => jobsApi.list({ mine: 'true', limit: 50 }), enabled: open && kind === 'job_inquiry' });
  const options = kind === 'service_offer' ? services.data?.items : jobs.data?.items;

  const pick = (id) => {
    setRef(id);
    const item = options?.find((o) => o._id === id);
    if (!item) return;
    setTitle(item.title);
    setPrice(kind === 'service_offer' ? `${formatMoney(item.price)} ${item.priceUnit !== 'fixed' ? RATE_UNIT_LABELS[item.priceUnit] : ''}`.trim() : formatBudget(item));
  };

  const attach = () => {
    if (!title.trim()) return;
    onAttach({ kind, title: title.trim(), priceOrBudget: price.trim() || undefined, referenceId: ref || undefined, note: note.trim() || undefined });
    setTitle(''); setPrice(''); setNote(''); setRef('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Send an offer card" size="max-w-md"
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button type="button" className="btn-primary" disabled={!title.trim()} onClick={attach}>Attach to message</button></div>}>
      <div className="space-y-4">
        <ToggleChips options={[{ value: 'service_offer', label: 'Service offer' }, { value: 'job_inquiry', label: 'Job inquiry' }]} value={kind} onChange={(k) => { setKind(k); setRef(''); }} />
        {options?.length > 0 && (
          <Field label={kind === 'service_offer' ? 'Pick one of your services' : 'Pick one of your jobs'}>
            <select className="input" value={ref} onChange={(e) => pick(e.target.value)}>
              <option value="">Custom…</option>
              {options.map((o) => <option key={o._id} value={o._id}>{o.title}</option>)}
            </select>
          </Field>
        )}
        <Field label="Title" required><input className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} /></Field>
        <Field label={kind === 'service_offer' ? 'Price' : 'Budget'}><input className="input mono" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="PKR 5,000 fixed" maxLength={80} /></Field>
        <Field label="Note"><textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} /></Field>
      </div>
    </Modal>
  );
}

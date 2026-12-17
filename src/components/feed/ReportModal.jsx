import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';
import { reportsApi } from '../../api/miscApi.js';
import { errMsg } from '../../api/axiosClient.js';

const REASONS = ['Spam or scam', 'Fake profile / impersonation', 'Harassment or abuse', 'Inappropriate content', 'Other'];

export default function ReportModal({ open, onClose, targetType, targetId }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const m = useMutation({
    mutationFn: () => reportsApi.create({ targetType, targetId, reason: details.trim() ? `${reason}: ${details.trim()}` : reason }),
    onSuccess: () => { toast.success('Thanks — our team will review this'); setDetails(''); onClose(); },
    onError: (e) => toast.error(errMsg(e)),
  });
  return (
    <Modal
      open={open} onClose={onClose} title={`Report ${targetType}`} size="max-w-md"
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>Cancel</button><button type="button" className="btn-danger" disabled={m.isPending} onClick={() => m.mutate()}>{m.isPending && <Spinner size={14} />}Submit report</button></div>}
    >
      <fieldset className="space-y-2">
        <legend className="label">What's wrong?</legend>
        {REASONS.map((r) => (
          <label key={r} className="flex items-center gap-3 min-h-[44px] px-3 rounded-xl bg-surface cursor-pointer">
            <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} className="accent-blue-600" />
            <span className="text-sm">{r}</span>
          </label>
        ))}
      </fieldset>
      <textarea className="input mt-3" placeholder="Add details (optional)" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={800} />
    </Modal>
  );
}

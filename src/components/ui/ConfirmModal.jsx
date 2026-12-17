import Modal from './Modal.jsx';
import Spinner from './Spinner.jsx';

export default function ConfirmModal({ open, onClose, onConfirm, title, text, confirmLabel = 'Confirm', danger = true, loading }) {
  return (
    <Modal
      open={open} onClose={onClose} title={title} size="max-w-sm"
      footer={
        <div className="flex gap-2 justify-end">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          <button type="button" className={danger ? 'btn-danger' : 'btn-primary'} onClick={onConfirm} disabled={loading}>
            {loading && <Spinner size={14} />}{confirmLabel}
          </button>
        </div>
      }
    >
      <p className="text-sm text-ink-2">{text}</p>
    </Modal>
  );
}

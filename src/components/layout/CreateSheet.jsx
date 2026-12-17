import { useNavigate } from 'react-router-dom';
import { Briefcase, PenSquare, ShoppingBag } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function CreateSheet() {
  const { createOpen, setCreateOpen, openComposer } = useUI();
  const { isClient } = useAuth();
  const navigate = useNavigate();
  const go = (path) => { setCreateOpen(false); navigate(path); };

  const options = [
    { icon: PenSquare, title: 'Post', text: 'Share an update, work sample or requirement', onClick: () => openComposer('update') },
    ...(isClient ? [] : [{ icon: ShoppingBag, title: 'Service', text: 'List a service or gig people can order', onClick: () => go('/services/new') }]),
    { icon: Briefcase, title: 'Job / Task', text: 'Hire someone for a job or a local task', onClick: () => go('/jobs/new') },
  ];

  return (
    <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create" size="max-w-md">
      <ul className="space-y-2">
        {options.map(({ icon: Icon, title, text, onClick }) => (
          <li key={title}>
            <button type="button" onClick={onClick} className="w-full flex items-center gap-4 p-4 rounded-xl bg-surface hover:bg-surface-hover border border-line text-left min-h-[64px]">
              <span className="h-11 w-11 rounded-xl bg-primary/15 text-blue-400 flex items-center justify-center shrink-0"><Icon size={20} /></span>
              <span><span className="block font-semibold">{title}</span><span className="block text-xs text-ink-2">{text}</span></span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}

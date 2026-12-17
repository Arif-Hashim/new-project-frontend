import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { jobsApi } from '../../api/marketplaceApi.js';
import { errMsg } from '../../api/axiosClient.js';
import { JOB_RATE_UNITS } from '../../config/roleConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import Field from '../ui/Field.jsx';
import Modal from '../ui/Modal.jsx';
import Spinner from '../ui/Spinner.jsx';

const schema = z.object({
  coverNote: z.string().trim().min(10, 'Tell the employer a little about yourself (10+ characters)').max(3000),
  proposedRate: z.string().optional(),
  rateUnit: z.string().optional(),
  estimatedTimeline: z.string().max(120).optional(),
});

/** "Quick Apply" slide-over drawer. */
export default function ApplyModal({ job, open, onClose }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { coverNote: '', proposedRate: '', rateUnit: job.rateUnit || 'fixed', estimatedTimeline: '' },
  });
  const profileLink = `${window.location.origin}/u/${user.username}`;

  const apply = useMutation({
    mutationFn: (v) => jobsApi.apply(job._id, v),
    onSuccess: () => {
      toast.success('Application sent!');
      reset(); onClose();
      qc.invalidateQueries({ queryKey: ['jobs'] });
      qc.invalidateQueries({ queryKey: ['job', job._id] });
      qc.invalidateQueries({ queryKey: ['my-applications'] });
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <Modal
      open={open} onClose={onClose} variant="drawer" title={`Apply: ${job.title}`}
      footer={<button type="submit" form="apply-form" className="btn-primary w-full" disabled={apply.isPending}>{apply.isPending && <Spinner size={16} />}Send application</button>}
    >
      <form id="apply-form" onSubmit={handleSubmit((v) => apply.mutate(v))} className="space-y-4" noValidate>
        <Field label="Cover note" required error={errors.coverNote?.message}>
          <textarea className="input !min-h-[140px]" placeholder="Why are you a good fit? Mention relevant experience…" {...register('coverNote')} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Proposed rate (PKR)"><input type="number" min="0" className="input mono" {...register('proposedRate')} /></Field>
          <Field label="Rate type">
            <select className="input" {...register('rateUnit')}>{JOB_RATE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</select>
          </Field>
        </div>
        <Field label="Estimated timeline"><input className="input" placeholder="e.g. 3 days, 2 weeks" {...register('estimatedTimeline')} /></Field>
        <Field label="Attached profile link"><input className="input mono text-xs" value={profileLink} readOnly aria-readonly="true" /></Field>
      </form>
    </Modal>
  );
}

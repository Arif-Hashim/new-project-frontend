import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { jobsApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';
import { CATEGORY_LIST, EDUCATION_LEVELS, JOB_RATE_UNITS, JOB_TYPES, LOCATION_TYPES } from '../config/roleConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import { clean } from '../utils/format.js';
import Field from '../components/ui/Field.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import TagInput from '../components/ui/TagInput.jsx';

const schema = z.object({
  title: z.string().trim().min(4, 'Title is too short').max(140),
  category: z.string().min(1, 'Choose a category'),
  educationLevel: z.string().optional(),
  jobType: z.string(),
  locationType: z.string(),
  city: z.string().optional(),
  area: z.string().optional(),
  budgetMin: z.string().optional(),
  budgetMax: z.string().optional(),
  rateUnit: z.string(),
  deadline: z.string().optional(),
  description: z.string().trim().min(10, 'Describe the job (10+ characters)'),
}).refine((d) => !d.budgetMin || !d.budgetMax || Number(d.budgetMax) >= Number(d.budgetMin), { message: 'Max must be at least the min', path: ['budgetMax'] });

export default function JobFormPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [skills, setSkills] = useState([]);
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: '', category: '', educationLevel: '', jobType: 'gig_contract', locationType: 'onsite', city: user.city, area: user.area || '', budgetMin: '', budgetMax: '', rateUnit: 'fixed', deadline: '', description: '' },
  });
  const category = watch('category');
  const locationType = watch('locationType');

  const create = useMutation({
    mutationFn: (v) => jobsApi.create({ ...clean(v), requiredSkills: skills }),
    onSuccess: ({ job }) => { toast.success('Job posted'); qc.invalidateQueries({ queryKey: ['jobs'] }); navigate(`/jobs/${job._id}`); },
    onError: (e) => toast.error(errMsg(e)),
  });

  return (
    <form onSubmit={handleSubmit((v) => create.mutate(v))} className="space-y-5 max-w-2xl mx-auto" noValidate>
      <PageHeader title="Post a job or task" subtitle="Hire a developer, a tutor, a plumber or a day-labourer." />
      <section className="card p-5 space-y-4">
        <Field label="Title" required error={errors.title?.message}><input className="input" placeholder="Need a plumber to fix a kitchen leak" {...register('title')} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Category" required error={errors.category?.message}>
            <select className="input" {...register('category')}><option value="">Select…</option>{CATEGORY_LIST.filter((c) => c.key !== 'client').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select>
          </Field>
          {category === 'education' && (
            <Field label="Required level"><select className="input" {...register('educationLevel')}><option value="">Any</option>{EDUCATION_LEVELS.map((l) => <option key={l}>{l}</option>)}</select></Field>
          )}
          <Field label="Job type"><select className="input" {...register('jobType')}>{JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
          <Field label="Location type"><select className="input" {...register('locationType')}>{LOCATION_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
          {locationType !== 'remote' && <>
            <Field label="City"><input className="input" {...register('city')} /></Field>
            <Field label="Area"><input className="input" {...register('area')} /></Field>
          </>}
        </div>
      </section>
      <section className="card p-5 space-y-4">
        <h2 className="font-semibold">Budget & timeline</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Min budget (PKR)"><input type="number" min="0" className="input mono" {...register('budgetMin')} /></Field>
          <Field label="Max budget (PKR)" error={errors.budgetMax?.message}><input type="number" min="0" className="input mono" {...register('budgetMax')} /></Field>
          <Field label="Budget type"><select className="input" {...register('rateUnit')}>{JOB_RATE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</select></Field>
          <Field label="Deadline"><input type="date" className="input" min={new Date().toISOString().slice(0, 10)} {...register('deadline')} /></Field>
        </div>
        <Field label="Description" required error={errors.description?.message}><textarea className="input !min-h-[140px]" {...register('description')} /></Field>
        <Field label="Required skills"><TagInput value={skills} onChange={setSkills} placeholder="React, Geyser repair, Algebra…" /></Field>
      </section>
      <div className="flex justify-end gap-3">
        <button type="button" className="btn-outline" onClick={() => navigate(-1)}>Cancel</button>
        <button className="btn-primary min-w-[140px]" disabled={create.isPending}>{create.isPending && <Spinner size={16} />}Post job</button>
      </div>
    </form>
  );
}

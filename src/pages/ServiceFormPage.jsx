import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { servicesApi } from '../api/marketplaceApi.js';
import { errMsg } from '../api/axiosClient.js';
import { CATEGORY_LIST, PRICE_UNITS } from '../config/roleConfig.js';
import { useAuth } from '../context/AuthContext.jsx';
import Field from '../components/ui/Field.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import TagInput from '../components/ui/TagInput.jsx';

const schema = z.object({
  title: z.string().trim().min(4, 'Title is too short').max(120),
  category: z.string().min(1, 'Choose a category'),
  description: z.string().trim().min(10, 'Describe your service (10+ characters)'),
  price: z.coerce.number({ invalid_type_error: 'Enter a price' }).min(0, 'Price cannot be negative'),
  priceUnit: z.string(),
  deliveryOrVisitTime: z.string().max(80).optional(),
  city: z.string().optional(),
  area: z.string().optional(),
  faqs: z.array(z.object({ question: z.string().trim().min(1, 'Required'), answer: z.string().trim().min(1, 'Required') })),
});

export default function ServiceFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tags, setTags] = useState([]);
  const [files, setFiles] = useState([]);
  const [removed, setRemoved] = useState([]);

  const existing = useQuery({ queryKey: ['service', id], queryFn: () => servicesApi.get(id), enabled: isEdit });
  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: '', category: user.primaryCategory === 'client' ? '' : user.primaryCategory, description: '', price: '', priceUnit: 'fixed', deliveryOrVisitTime: '', city: user.city, area: user.area || '', faqs: [] },
  });
  const faqs = useFieldArray({ control, name: 'faqs' });

  useEffect(() => {
    const s = existing.data?.service;
    if (!s) return;
    reset({ title: s.title, category: s.category, description: s.description, price: s.price, priceUnit: s.priceUnit, deliveryOrVisitTime: s.deliveryOrVisitTime || '', city: s.city || '', area: s.area || '', faqs: s.faqs || [] });
    setTags(s.subTags || []);
  }, [existing.data, reset]);

  const keptImages = (existing.data?.service.images || []).filter((i) => !removed.includes(i.publicId));
  const previews = useMemo(() => files.map((f) => ({ f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => previews.forEach((p) => URL.revokeObjectURL(p.url)), [previews]);
  const room = 6 - keptImages.length - files.length;

  const save = useMutation({
    mutationFn: (v) => {
      const fd = new FormData();
      ['title', 'category', 'description', 'price', 'priceUnit', 'deliveryOrVisitTime', 'city', 'area'].forEach((k) => { if (v[k] !== '' && v[k] != null) fd.append(k, v[k]); });
      fd.append('subTags', JSON.stringify(tags));
      fd.append('faqs', JSON.stringify(v.faqs));
      files.forEach((f) => fd.append('images', f));
      if (isEdit) fd.append('removeImages', JSON.stringify(removed));
      return isEdit ? servicesApi.update(id, fd) : servicesApi.create(fd);
    },
    onSuccess: ({ service }) => {
      toast.success(isEdit ? 'Service updated' : 'Service published');
      qc.invalidateQueries({ queryKey: ['services'] });
      qc.invalidateQueries({ queryKey: ['service', service._id] });
      navigate(`/services/${service._id}`);
    },
    onError: (e) => toast.error(errMsg(e)),
  });

  if (isEdit && existing.isPending) return <div className="skeleton h-96" />;

  return (
    <form onSubmit={handleSubmit((v) => save.mutate(v))} className="space-y-5 max-w-2xl mx-auto" noValidate>
      <PageHeader title={isEdit ? 'Edit service' : 'Create a service'} subtitle="Describe what you offer, your price and how fast you deliver." />
      <section className="card p-5 space-y-4">
        <Field label="Title" required error={errors.title?.message}><input className="input" placeholder="I will build your business website in React" {...register('title')} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Category" required error={errors.category?.message}>
            <select className="input" {...register('category')}>
              <option value="">Select…</option>{CATEGORY_LIST.filter((c) => c.key !== 'client').map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
            </select>
          </Field>
          <Field label="Delivery / visit time"><input className="input" placeholder="e.g. 3 days, Same-day visit" {...register('deliveryOrVisitTime')} /></Field>
          <Field label="Price (PKR)" required error={errors.price?.message}><input type="number" min="0" className="input mono" {...register('price')} /></Field>
          <Field label="Pricing type">
            <select className="input" {...register('priceUnit')}>{PRICE_UNITS.map((u) => <option key={u.value} value={u.value}>{u.label}</option>)}</select>
          </Field>
          <Field label="City"><input className="input" {...register('city')} /></Field>
          <Field label="Area"><input className="input" {...register('area')} /></Field>
        </div>
        <Field label="Description" required error={errors.description?.message}><textarea className="input !min-h-[140px]" {...register('description')} /></Field>
        <Field label="Tags"><TagInput value={tags} onChange={setTags} placeholder="React, Logo design, Geyser repair…" /></Field>
      </section>

      <section className="card p-5 space-y-3">
        <h2 className="font-semibold">Images <span className="text-ink-3 text-sm font-normal">(up to 6)</span></h2>
        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
          {keptImages.map((im) => (
            <div key={im.publicId} className="relative aspect-video rounded-xl overflow-hidden bg-bg">
              <img src={im.url} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => setRemoved((r) => [...r, im.publicId])} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 flex items-center justify-center" aria-label="Remove image"><X size={14} /></button>
            </div>
          ))}
          {previews.map((p, i) => (
            <div key={p.url} className="relative aspect-video rounded-xl overflow-hidden bg-bg">
              <img src={p.url} alt="" className="w-full h-full object-cover" />
              <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="absolute top-1 right-1 h-6 w-6 rounded-full bg-black/70 flex items-center justify-center" aria-label="Remove image"><X size={14} /></button>
            </div>
          ))}
          {room > 0 && (
            <label className="aspect-video rounded-xl border-2 border-dashed border-line-strong flex flex-col items-center justify-center text-ink-3 hover:text-ink hover:border-ink-3 cursor-pointer text-xs gap-1">
              <ImagePlus size={20} />Add<input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { setFiles((f) => [...f, ...[...e.target.files].filter((x) => x.type.startsWith('image/'))].slice(0, 6 - keptImages.length)); e.target.value = ''; }} />
            </label>
          )}
        </div>
      </section>

      <section className="card p-5 space-y-3">
        <div className="flex items-center justify-between"><h2 className="font-semibold">FAQs</h2>
          <button type="button" className="btn-outline btn-sm" onClick={() => faqs.append({ question: '', answer: '' })} disabled={faqs.fields.length >= 10}><Plus size={14} />Add</button></div>
        {faqs.fields.length === 0 && <p className="text-sm text-ink-3">Answer common questions to win more orders.</p>}
        {faqs.fields.map((f, i) => (
          <div key={f.id} className="rounded-xl bg-bg border border-line p-3 space-y-2">
            <div className="flex gap-2">
              <input className="input" placeholder="Question" aria-label="Question" {...register(`faqs.${i}.question`)} />
              <button type="button" className="h-11 w-11 shrink-0 flex items-center justify-center rounded-xl text-ink-3 hover:text-danger hover:bg-danger/10" onClick={() => faqs.remove(i)} aria-label="Remove FAQ"><Trash2 size={16} /></button>
            </div>
            <textarea className="input !min-h-[64px]" placeholder="Answer" aria-label="Answer" {...register(`faqs.${i}.answer`)} />
            {(errors.faqs?.[i]?.question || errors.faqs?.[i]?.answer) && <p className="text-xs text-danger">Both question and answer are required</p>}
          </div>
        ))}
      </section>

      <div className="flex justify-end gap-3">
        <button type="button" className="btn-outline" onClick={() => navigate(-1)}>Cancel</button>
        <button className="btn-primary min-w-[140px]" disabled={save.isPending}>{save.isPending && <Spinner size={16} />}{isEdit ? 'Save changes' : 'Publish service'}</button>
      </div>
    </form>
  );
}

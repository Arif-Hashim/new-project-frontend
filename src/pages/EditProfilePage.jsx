import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { useUpdateProfile } from '../hooks/useRoleProfile.js';
import { CATEGORY_CONFIG, CITIES, deriveSubTags, hydrateRoleDetails, validateRoleDetails } from '../config/roleConfig.js';
import DynamicFields from '../components/profile/DynamicFields.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import Field from '../components/ui/Field.jsx';
import PageHeader from '../components/ui/PageHeader.jsx';
import RoleBadge from '../components/ui/RoleBadge.jsx';
import Spinner from '../components/ui/Spinner.jsx';

export default function EditProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const update = useUpdateProfile();
  const cfg = CATEGORY_CONFIG[user.primaryCategory];
  const [form, setForm] = useState({ fullName: user.fullName, phone: user.phone || '', city: user.city, area: user.area || '', bio: user.bio || '', roleTitle: user.roleTitle });
  const [details, setDetails] = useState(() => hydrateRoleDetails(user.primaryCategory, user.roleDetails));
  const [errors, setErrors] = useState({});
  const [avatar, setAvatar] = useState(null);
  const [cover, setCover] = useState(null);

  const avatarUrl = useMemo(() => (avatar ? URL.createObjectURL(avatar) : user.avatarUrl), [avatar, user.avatarUrl]);
  const coverUrl = useMemo(() => (cover ? URL.createObjectURL(cover) : user.coverUrl), [cover, user.coverUrl]);
  useEffect(() => () => { if (avatar) URL.revokeObjectURL(avatarUrl); }, [avatar, avatarUrl]);
  useEffect(() => () => { if (cover) URL.revokeObjectURL(coverUrl); }, [cover, coverUrl]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    if (form.fullName.trim().length < 2) return toast.error('Enter your full name');
    const errs = validateRoleDetails(user.primaryCategory, details);
    setErrors(errs);
    if (Object.keys(errs).length) return toast.error('Please complete the required fields');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== '' || k === 'bio' || k === 'area') fd.append(k, v); });
    fd.append('subTags', JSON.stringify(deriveSubTags(user.primaryCategory, details)));
    fd.append('roleDetails', JSON.stringify(details));
    if (avatar) fd.append('avatar', avatar);
    if (cover) fd.append('cover', cover);
    return update.mutate(fd, { onSuccess: () => navigate(`/u/${user.username}`) });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <PageHeader title="Edit profile" subtitle="Keep your details fresh so the right people find you." />

      <section className="card overflow-hidden">
        <div className="relative h-32 md:h-40 bg-gradient-to-br from-primary/40 via-elevated to-accent/30">
          {coverUrl && <img src={coverUrl} alt="" className="absolute inset-0 w-full h-full object-cover" />}
          <label className="absolute bottom-2 right-2 btn-outline btn-sm bg-black/50 cursor-pointer"><Camera size={14} />Cover<input type="file" accept="image/*" className="sr-only" onChange={(e) => setCover(e.target.files[0] || null)} /></label>
        </div>
        <div className="px-5 pb-5 -mt-10 flex items-end gap-4">
          <div className="relative rounded-full border-4 border-surface bg-surface">
            <Avatar src={avatarUrl} name={form.fullName} size="xl" />
            <label className="absolute bottom-0 right-0 h-9 w-9 rounded-full bg-primary flex items-center justify-center cursor-pointer border-2 border-surface" aria-label="Change avatar"><Camera size={16} /><input type="file" accept="image/*" className="sr-only" onChange={(e) => setAvatar(e.target.files[0] || null)} /></label>
          </div>
          <div className="pb-1"><p className="font-semibold">@{user.username}</p><RoleBadge category={user.primaryCategory} label={cfg?.label} /></div>
        </div>
      </section>

      <section className="card p-5 space-y-4">
        <h2 className="font-semibold">Basics</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Full name" required><input className="input" value={form.fullName} onChange={set('fullName')} /></Field>
          <Field label="Phone"><input className="input" type="tel" value={form.phone} onChange={set('phone')} /></Field>
          <Field label="City" required><input className="input" list="edit-cities" value={form.city} onChange={set('city')} /><datalist id="edit-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist></Field>
          <Field label="Area / locality"><input className="input" value={form.area} onChange={set('area')} /></Field>
          {cfg?.roles.length > 1 && (
            <Field label="Specific role" className="sm:col-span-2">
              <select className="input" value={form.roleTitle} onChange={set('roleTitle')}>{cfg.roles.map((r) => <option key={r}>{r}</option>)}</select>
            </Field>
          )}
          <Field label="Bio" className="sm:col-span-2" hint={`${form.bio.length}/600`}><textarea className="input" maxLength={600} value={form.bio} onChange={set('bio')} placeholder="Tell clients what you do and why they should hire you." /></Field>
        </div>
      </section>

      <section className="card p-5 space-y-4">
        <h2 className="font-semibold">{form.roleTitle} details</h2>
        <DynamicFields category={user.primaryCategory} value={details} onChange={setDetails} errors={errors} />
      </section>

      <div className="flex gap-3 justify-end sticky bottom-20 lg:bottom-4">
        <button type="button" className="btn-outline bg-bg" onClick={() => navigate(-1)}>Cancel</button>
        <button className="btn-primary min-w-[140px]" disabled={update.isPending}>{update.isPending && <Spinner size={16} />}Save changes</button>
      </div>
    </form>
  );
}

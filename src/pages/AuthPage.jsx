import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, ArrowRight, Check, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api/axiosClient.js';
import {
  APP_NAME, CATEGORY_CONFIG, CATEGORY_LIST, CITIES, defaultRoleDetails, deriveSubTags, validateRoleDetails,
} from '../config/roleConfig.js';
import DynamicFields from '../components/profile/DynamicFields.jsx';
import Field from '../components/ui/Field.jsx';
import Spinner from '../components/ui/Spinner.jsx';
import ToggleChips from '../components/ui/ToggleChips.jsx';

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Enter your email, phone or username'),
  password: z.string().min(1, 'Enter your password'),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_.]{3,30}$/, '3–30 characters: letters, numbers, _ or .'),
  email: z.string().trim().email('Enter a valid email').or(z.literal('')),
  phone: z.string().trim().regex(/^[+0-9\-\s]{7,20}$/, 'Enter a valid phone number').or(z.literal('')),
  password: z.string().min(8, 'At least 8 characters'),
  city: z.string().trim().min(2, 'Select your city'),
  area: z.string().trim().optional(),
  primaryCategory: z.string().min(1, 'Choose your identity'),
  roleTitle: z.string().min(1, 'Choose your specific role'),
});

function LoginForm({ onDone }) {
  const { login } = useAuth();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });
  const submit = async (v) => {
    setBusy(true);
    try { await login(v); onDone(); } catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <Field label="Email, phone or username" error={errors.identifier?.message}><input className="input" autoComplete="username" autoFocus {...register('identifier')} /></Field>
      <Field label="Password" error={errors.password?.message}><input type="password" className="input" autoComplete="current-password" {...register('password')} /></Field>
      <button className="btn-primary w-full" disabled={busy}>{busy && <Spinner size={16} />}Log in</button>
    </form>
  );
}

function RegisterForm({ onDone }) {
  const { register: signUp } = useAuth();
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState({});
  const [detailErrors, setDetailErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const { register, trigger, watch, setValue, setError, getValues, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema), mode: 'onTouched',
    defaultValues: { fullName: '', username: '', email: '', phone: '', password: '', city: '', area: '', primaryCategory: '', roleTitle: '' },
  });
  const category = watch('primaryCategory');
  const roleTitle = watch('roleTitle');
  const cfg = CATEGORY_CONFIG[category];

  const next1 = async () => {
    const ok = await trigger(['fullName', 'username', 'email', 'phone', 'password', 'city']);
    const { email, phone } = getValues();
    if (ok && !email && !phone) { setError('email', { message: 'Provide an email or a phone number' }); return; }
    if (ok) setStep(2);
  };
  const next2 = async () => { if (await trigger(['primaryCategory', 'roleTitle'])) setStep(3); };

  const chooseCategory = (key) => {
    setValue('primaryCategory', key, { shouldValidate: true });
    const roles = CATEGORY_CONFIG[key].roles;
    setValue('roleTitle', roles.length === 1 ? roles[0] : '', { shouldValidate: false });
    setDetails(defaultRoleDetails(key));
    setDetailErrors({});
  };

  const finish = async () => {
    const errs = validateRoleDetails(category, details);
    setDetailErrors(errs);
    if (Object.keys(errs).length) return;
    const v = getValues();
    setBusy(true);
    try {
      await signUp({
        ...v, email: v.email || undefined, phone: v.phone || undefined, area: v.area || '',
        subTags: deriveSubTags(category, details), roleDetails: details,
      });
      toast.success('Welcome aboard!');
      onDone();
    } catch (e) {
      const list = e.response?.data?.errors;
      if (list) setDetailErrors(Object.fromEntries(list.filter((x) => x.path.startsWith('roleDetails.')).map((x) => [x.path.split('.')[1], x.message])));
      toast.error(errMsg(e));
      if (/username|email|phone/i.test(errMsg(e))) setStep(1);
    } finally { setBusy(false); }
  };

  const steps = ['Account', 'Identity', 'Details'];
  return (
    <div>
      <ol className="flex items-center gap-2 mb-6" aria-label="Sign-up progress">
        {steps.map((s, i) => {
          const n = i + 1;
          return (
            <li key={s} className="flex-1" aria-current={step === n ? 'step' : undefined}>
              <div className={`h-1.5 rounded-full ${step >= n ? 'bg-primary' : 'bg-elevated'}`} />
              <p className={`text-xs mt-1.5 flex items-center gap-1 ${step >= n ? 'text-ink' : 'text-ink-3'}`}>{step > n && <Check size={12} className="text-success" />}{n}. {s}</p>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="space-y-4">
          <Field label="Full name" error={errors.fullName?.message}><input className="input" autoComplete="name" {...register('fullName')} /></Field>
          <Field label="Username" error={errors.username?.message} hint="Your profile link: /u/username"><input className="input" autoComplete="username" {...register('username')} /></Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Email" error={errors.email?.message}><input type="email" className="input" autoComplete="email" {...register('email')} /></Field>
            <Field label="Phone" error={errors.phone?.message}><input type="tel" className="input" autoComplete="tel" placeholder="+92 3xx xxxxxxx" {...register('phone')} /></Field>
          </div>
          <Field label="Password" error={errors.password?.message}><input type="password" className="input" autoComplete="new-password" {...register('password')} /></Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="City" error={errors.city?.message}>
              <input className="input" list="signup-cities" {...register('city')} />
              <datalist id="signup-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </Field>
            <Field label="Area / locality"><input className="input" placeholder="e.g. Gulshan-e-Iqbal" {...register('area')} /></Field>
          </div>
          <button type="button" className="btn-primary w-full" onClick={next1}>Continue<ArrowRight size={16} /></button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h3 className="font-semibold mb-3">Choose your identity</h3>
            <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Category">
              {CATEGORY_LIST.map((c) => (
                <button key={c.key} type="button" role="radio" aria-checked={category === c.key} onClick={() => chooseCategory(c.key)}
                  className={`text-left p-4 rounded-2xl border transition min-h-[88px] ${category === c.key ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'border-line-strong bg-bg hover:border-ink-3'} ${c.key === 'client' ? 'sm:col-span-2' : ''}`}>
                  <span className={`inline-flex h-10 w-10 rounded-xl items-center justify-center border ${c.badge}`}><c.icon size={20} /></span>
                  <p className="font-semibold mt-2">{c.label}</p>
                  <p className="text-xs text-ink-2">{c.blurb}</p>
                </button>
              ))}
            </div>
            {errors.primaryCategory && <p className="text-xs text-danger mt-2">{errors.primaryCategory.message}</p>}
          </div>
          {cfg && cfg.roles.length > 1 && (
            <div>
              <h3 className="font-semibold mb-3">Your specific role</h3>
              <ToggleChips options={cfg.roles} value={roleTitle} onChange={(r) => setValue('roleTitle', r, { shouldValidate: true })} />
              {errors.roleTitle && <p className="text-xs text-danger mt-2">{errors.roleTitle.message}</p>}
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" className="btn-outline" onClick={() => setStep(1)}><ArrowLeft size={16} />Back</button>
            <button type="button" className="btn-primary flex-1" onClick={next2}>Continue<ArrowRight size={16} /></button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div>
            <h3 className="font-semibold">Tell people about your work</h3>
            <p className="text-sm text-ink-2">Details for <b>{roleTitle}</b> — you can edit these anytime.</p>
          </div>
          <DynamicFields category={category} value={details} onChange={setDetails} errors={detailErrors} />
          <div className="flex gap-3">
            <button type="button" className="btn-outline" onClick={() => setStep(2)}><ArrowLeft size={16} />Back</button>
            <button type="button" className="btn-primary flex-1" disabled={busy} onClick={finish}>{busy && <Spinner size={16} />}Create account</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const from = location.state?.from?.pathname || '/';
  if (!loading && user) return <Navigate to={from} replace />;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-[radial-gradient(ellipse_at_top,#12204a_0%,#090D16_55%)]">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-center gap-2 mb-6 font-extrabold text-2xl tracking-tight">
          <span className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center"><Layers size={22} /></span>{APP_NAME}
        </div>
        <div className="card p-5 sm:p-8 shadow-2xl">
          <h1 className="text-xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="text-sm text-ink-2 mt-1 mb-6">
            {mode === 'login' ? 'Log in to find talent, post work and chat in real time.' : 'One profile for your skills, services and jobs — built for every kind of work.'}
          </p>
          {mode === 'login' ? <LoginForm onDone={() => navigate(from, { replace: true })} /> : <RegisterForm onDone={() => navigate('/', { replace: true })} />}
          <p className="text-sm text-ink-2 text-center mt-6">
            {mode === 'login' ? "Don't have an account?" : 'Already registered?'}{' '}
            <button type="button" className="text-blue-400 font-semibold hover:underline" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

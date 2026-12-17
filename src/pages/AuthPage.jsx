import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft, ArrowRight, Check, Eye, EyeOff, Layers, Lock, Mail, Star, Users,
} from 'lucide-react';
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

const lightInputCls =
  'w-full bg-white border border-slate-300 rounded-xl px-3.5 min-h-[46px] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 transition';

function LoginForm({ onDone }) {
  const { login } = useAuth();
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(true);
  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(loginSchema) });

  const submit = async (v) => {
    setBusy(true);
    try {
      await login(v);
      onDone();
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-4" noValidate>
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email, phone or username</label>
        <div className="relative">
          <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            className={`${lightInputCls} pl-10`}
            autoComplete="username"
            placeholder="name@example.com"
            autoFocus
            {...register('identifier')}
          />
        </div>
        {errors.identifier?.message && <p className="text-xs text-red-600 mt-1">{errors.identifier.message}</p>}
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-700">Password</label>
          <button
            type="button"
            className="text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
            onClick={() => toast('Password reset coming soon!')}
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type={showPw ? 'text' : 'password'}
            className={`${lightInputCls} pl-10 pr-10`}
            autoComplete="current-password"
            placeholder="Enter your password"
            {...register('password')}
          />
          <button
            type="button"
            aria-label={showPw ? 'Hide password' : 'Show password'}
            onClick={() => setShowPw((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition"
          >
            {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {errors.password?.message && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
      </div>

      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
        />
        Remember me
      </label>

      <button
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm min-h-[46px] shadow-lg shadow-blue-600/25 transition disabled:opacity-60"
        disabled={busy}
      >
        {busy ? <Spinner size={16} /> : null}
        Log in
        {!busy && <ArrowRight size={16} />}
      </button>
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
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '', username: '', email: '', phone: '', password: '', city: '', area: '', primaryCategory: '', roleTitle: '',
    },
  });
  const category = watch('primaryCategory');
  const roleTitle = watch('roleTitle');
  const cfg = CATEGORY_CONFIG[category];

  const next1 = async () => {
    const ok = await trigger(['fullName', 'username', 'email', 'phone', 'password', 'city']);
    const { email, phone } = getValues();
    if (ok && !email && !phone) {
      setError('email', { message: 'Provide an email or a phone number' });
      return;
    }
    if (ok) setStep(2);
  };
  const next2 = async () => {
    if (await trigger(['primaryCategory', 'roleTitle'])) setStep(3);
  };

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
        ...v,
        email: v.email || undefined,
        phone: v.phone || undefined,
        area: v.area || '',
        subTags: deriveSubTags(category, details),
        roleDetails: details,
      });
      toast.success('Welcome aboard!');
      onDone();
    } catch (e) {
      const list = e.response?.data?.errors;
      if (list) {
        setDetailErrors(
          Object.fromEntries(list.filter((x) => x.path.startsWith('roleDetails.')).map((x) => [x.path.split('.')[1], x.message])),
        );
      }
      toast.error(errMsg(e));
      if (/username|email|phone/i.test(errMsg(e))) setStep(1);
    } finally {
      setBusy(false);
    }
  };

  const steps = ['Account', 'Identity', 'Details'];
  return (
    <div className="text-slate-900">
      <ol className="flex items-center gap-2 mb-5" aria-label="Sign-up progress">
        {steps.map((s, i) => {
          const n = i + 1;
          return (
            <li key={s} className="flex-1" aria-current={step === n ? 'step' : undefined}>
              <div className={`h-1.5 rounded-full transition-colors ${step >= n ? 'bg-blue-600' : 'bg-slate-200'}`} />
              <p className={`text-xs mt-1.5 flex items-center gap-1 font-medium ${step >= n ? 'text-slate-900' : 'text-slate-400'}`}>
                {step > n && <Check size={12} className="text-emerald-600" />}
                {n}. {s}
              </p>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full name</label>
            <input className={lightInputCls} autoComplete="name" {...register('fullName')} />
            {errors.fullName?.message && <p className="text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Username</label>
            <input className={lightInputCls} autoComplete="username" placeholder="Your link: /u/username" {...register('username')} />
            {errors.username?.message && <p className="text-xs text-red-600 mt-1">{errors.username.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
              <input type="email" className={lightInputCls} autoComplete="email" {...register('email')} />
              {errors.email?.message && <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
              <input type="tel" className={lightInputCls} autoComplete="tel" placeholder="+92 3xx xxxxxxx" {...register('phone')} />
              {errors.phone?.message && <p className="text-xs text-red-600 mt-1">{errors.phone.message}</p>}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
            <input type="password" className={lightInputCls} autoComplete="new-password" {...register('password')} />
            {errors.password?.message && <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>}
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input className={lightInputCls} list="signup-cities" {...register('city')} />
              <datalist id="signup-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
              {errors.city?.message && <p className="text-xs text-red-600 mt-1">{errors.city.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Area / locality</label>
              <input className={lightInputCls} placeholder="e.g. Gulshan-e-Iqbal" {...register('area')} />
            </div>
          </div>
          <button
            type="button"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm min-h-[46px] shadow-lg shadow-blue-600/25 transition mt-2"
            onClick={next1}
          >
            Continue <ArrowRight size={16} />
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900 mb-3">Choose your identity</h3>
            <div className="grid sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Category">
              {CATEGORY_LIST.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  role="radio"
                  aria-checked={category === c.key}
                  onClick={() => chooseCategory(c.key)}
                  className={`text-left p-3.5 rounded-2xl border transition min-h-[84px] ${
                    category === c.key
                      ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                  } ${c.key === 'client' ? 'sm:col-span-2' : ''}`}
                >
                  <span className={`inline-flex h-9 w-9 rounded-xl items-center justify-center border ${c.badge}`}>
                    <c.icon size={18} />
                  </span>
                  <p className="font-semibold text-slate-900 mt-2 text-sm">{c.label}</p>
                  <p className="text-xs text-slate-500">{c.blurb}</p>
                </button>
              ))}
            </div>
            {errors.primaryCategory && <p className="text-xs text-red-600 mt-2">{errors.primaryCategory.message}</p>}
          </div>
          {cfg && cfg.roles.length > 1 && (
            <div>
              <h3 className="font-semibold text-slate-900 mb-2 text-sm">Your specific role</h3>
              <ToggleChips options={cfg.roles} value={roleTitle} onChange={(r) => setValue('roleTitle', r, { shouldValidate: true })} />
              {errors.roleTitle && <p className="text-xs text-red-600 mt-2">{errors.roleTitle.message}</p>}
            </div>
          )}
          <div className="flex gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm px-4 min-h-[44px] transition"
              onClick={() => setStep(1)}
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm min-h-[44px] shadow-lg shadow-blue-600/25 transition"
              onClick={next2}
            >
              Continue <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-slate-900">Tell people about your work</h3>
            <p className="text-xs text-slate-500">
              Details for <b>{roleTitle}</b> — you can edit these anytime.
            </p>
          </div>
          <div className="bg-slate-900 rounded-2xl p-4">
            <DynamicFields category={category} value={details} onChange={setDetails} errors={detailErrors} />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm px-4 min-h-[44px] transition"
              onClick={() => setStep(2)}
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm min-h-[44px] shadow-lg shadow-blue-600/25 transition disabled:opacity-60"
              disabled={busy}
              onClick={finish}
            >
              {busy && <Spinner size={16} />} Create account
            </button>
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
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F8FAFC] overflow-hidden">
      {/* LEFT PANEL — Modern Royal-Blue Gradient Hero */}
      <div className="relative lg:w-[54%] bg-[linear-gradient(145deg,#0B1B4D_0%,#14399B_52%,#1D4ED8_100%)] text-white flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        {/* Soft glowing orbs */}
        <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-400/20 blur-3xl" />
        <div className="pointer-events-none absolute bottom-10 right-10 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl" />

        {/* Original Logo */}
        <div className="relative z-10 flex items-center gap-2.5 font-extrabold text-2xl tracking-tight">
          <span className="h-10 w-10 rounded-xl bg-blue-500/90 shadow-lg shadow-blue-900/40 flex items-center justify-center ring-1 ring-white/25">
            <Layers size={22} className="text-white" />
          </span>
          {APP_NAME}
        </div>

        {/* Hero Headline + Floating Talent Cards */}
        <div className="relative z-10 my-10 lg:my-0">
          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-extrabold leading-[1.15] tracking-tight">
            Find skilled talent.
            <br />
            Showcase your work.
            <br />
            <span className="text-blue-200">Connect instantly.</span>
          </h1>
          <p className="text-blue-100/85 text-sm sm:text-base mt-4 max-w-md leading-relaxed">
            The leading community for freelancers, tradespeople, and clients across Pakistan.
          </p>

          {/* Floating showcase cards (visible on sm+) */}
          <div className="hidden sm:grid gap-3 mt-10 max-w-md relative">
            {/* Card 1 */}
            <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-3.5 shadow-xl w-[88%]">
              <div className="h-10 w-10 rounded-full bg-emerald-400/25 border border-emerald-200/40 flex items-center justify-center font-bold text-sm">
                A
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm truncate">Ali · Science Teacher</p>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
                    <Star size={12} fill="currentColor" /> 4.9
                  </span>
                </div>
                <p className="text-xs text-blue-100/80 truncate">Math & Physics tutoring in Karachi</p>
              </div>
            </div>

            {/* Card 2 */}
            <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-3.5 shadow-xl w-[88%] ml-auto">
              <div className="h-10 w-10 rounded-full bg-sky-400/25 border border-sky-200/40 flex items-center justify-center font-bold text-sm">
                S
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm truncate">Sarah K. · Web Developer</p>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-500/40 text-blue-100 border border-blue-300/30">
                    Hiring
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-blue-100">React</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-blue-100">Tailwind</span>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="flex items-center gap-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-3.5 shadow-xl w-[85%]">
              <div className="h-10 w-10 rounded-full bg-amber-400/25 border border-amber-200/40 flex items-center justify-center font-bold text-sm">
                B
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm truncate">Bilal A. · Plumber & Trades</p>
                <p className="text-xs text-blue-100/80 truncate">Available now · Karachi, Gulshan</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom social proof */}
        <div className="relative z-10 flex items-center gap-3 text-xs sm:text-sm text-blue-100/90">
          <div className="flex -space-x-2">
            <span className="h-7 w-7 rounded-full bg-blue-400/40 ring-2 ring-[#14399B] flex items-center justify-center text-[10px] font-bold">AK</span>
            <span className="h-7 w-7 rounded-full bg-emerald-400/40 ring-2 ring-[#14399B] flex items-center justify-center text-[10px] font-bold">SR</span>
            <span className="h-7 w-7 rounded-full bg-amber-400/40 ring-2 ring-[#14399B] flex items-center justify-center text-[10px] font-bold">BA</span>
          </div>
          <span className="flex items-center gap-1.5 font-medium">
            <Users size={14} className="text-blue-200" /> Join local professionals & clients across Pakistan
          </span>
        </div>

        {/* Smooth Curved SVG Divider (Desktop only) */}
        <svg
          className="hidden lg:block absolute top-0 -right-[1px] h-full w-24 text-[#F8FAFC] pointer-events-none"
          viewBox="0 0 100 800"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M100,0 C20,220 120,560 0,800 L100,800 Z" fill="currentColor" />
        </svg>
      </div>

      {/* RIGHT PANEL — Clean White Auth Card */}
      <div className="flex-1 flex items-center justify-center px-4 py-10 sm:px-8 lg:px-12 relative">
        <div className="w-full max-w-[440px]">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h2>
            <p className="text-sm text-slate-500 mt-1 mb-6">
              {mode === 'login'
                ? 'Log in to find talent, post work and chat in real time.'
                : 'One profile for your skills, services and jobs.'}
            </p>

            {mode === 'login' ? (
              <LoginForm onDone={() => navigate(from, { replace: true })} />
            ) : (
              <RegisterForm onDone={() => navigate('/', { replace: true })} />
            )}

            <p className="text-sm text-slate-500 text-center mt-6">
              {mode === 'login' ? "Don't have an account?" : 'Already registered?'}{' '}
              <button
                type="button"
                className="text-blue-600 font-semibold hover:text-blue-700 hover:underline"
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
              >
                {mode === 'login' ? 'Sign up for free' : 'Log in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
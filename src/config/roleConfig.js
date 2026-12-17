import { Code2, GraduationCap, Wrench, Sprout, Briefcase } from 'lucide-react';

export const APP_NAME = 'WorkSphere';

export const EDUCATION_LEVELS = ['School', 'College', 'University'];
export const TEACHING_MODES = ['Online', 'Home Tuition', 'Academy/In-Person'];

export const RATE_UNIT_LABELS = {
  hourly: 'per hour', project: 'per project', monthly: 'per month', session: 'per session', visit: 'per visit',
  daily: 'per day', contract: 'per contract', per_acre: 'per acre', per_trip: 'per trip', fixed: 'fixed',
};
const units = (vals) => vals.map((v) => ({ value: v, label: RATE_UNIT_LABELS[v] }));

/**
 * Master role dictionary. Drives: signup step 2/3, edit profile, profile info grid, filters and badges.
 * Field types: tags | number | select | multiselect | boolean | text
 */
export const CATEGORY_CONFIG = {
  tech_creative: {
    key: 'tech_creative', label: 'Tech & Creative', short: 'Developers', icon: Code2,
    blurb: 'Developers, designers, editors, writers',
    badge: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    roles: ['Web Developer', 'Graphic Designer', 'Video Editor', 'UI/UX Designer', 'Content Writer', 'Digital Marketer'],
    fields: [
      { name: 'skills', label: 'Skills', type: 'tags', placeholder: 'React, Node.js, MongoDB' },
      { name: 'tools', label: 'Tools', type: 'tags', placeholder: 'Figma, Premiere Pro, Photoshop' },
      { name: 'portfolioLinks', label: 'Portfolio links', type: 'tags', placeholder: 'https://github.com/you', isUrl: true },
      { name: 'experienceYears', label: 'Experience (years)', type: 'number' },
      { name: 'rateAmount', label: 'Rate (PKR)', type: 'number' },
      { name: 'rateUnit', label: 'Rate type', type: 'select', options: units(['hourly', 'project', 'monthly']) },
    ],
  },
  education: {
    key: 'education', label: 'Education & Tutors', short: 'Tutors', icon: GraduationCap,
    blurb: 'Teachers, tutors, exam coaches',
    badge: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    roles: ['Math Teacher', 'Science Teacher', 'English/Language Tutor', 'Computer/Coding Tutor', 'Exam Prep Coach'],
    fields: [
      { name: 'subjects', label: 'Subjects', type: 'tags', placeholder: 'Algebra, Physics, IELTS', required: true },
      { name: 'educationLevels', label: 'Education level', type: 'multiselect', options: EDUCATION_LEVELS.map((v) => ({ value: v, label: v })), required: true },
      { name: 'teachingModes', label: 'Teaching mode', type: 'multiselect', options: TEACHING_MODES.map((v) => ({ value: v, label: v })), required: true },
      { name: 'feeAmount', label: 'Fee (PKR)', type: 'number' },
      { name: 'feeUnit', label: 'Fee type', type: 'select', options: units(['hourly', 'monthly', 'session']) },
      { name: 'experienceYears', label: 'Experience (years)', type: 'number' },
    ],
  },
  skilled_trades: {
    key: 'skilled_trades', label: 'Skilled Trades', short: 'Plumbers & Trades', icon: Wrench,
    blurb: 'Plumber, electrician, barber (Naai), carpenter…',
    badge: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    roles: ['Plumber', 'Electrician', 'Barber (Naai)', 'Carpenter', 'AC/Appliance Technician', 'Painter', 'Mason', 'Mechanic'],
    fields: [
      { name: 'specialties', label: 'Specialties', type: 'tags', placeholder: 'Pipe fitting, Geyser repair' },
      { name: 'serviceAreas', label: 'Service areas', type: 'tags', placeholder: 'Gulshan, DHA, Clifton' },
      { name: 'rateAmount', label: 'Rate (PKR)', type: 'number' },
      { name: 'rateUnit', label: 'Rate type', type: 'select', options: units(['visit', 'hourly', 'daily', 'contract']) },
      { name: 'experienceYears', label: 'Experience (years)', type: 'number' },
      { name: 'directCallAllowed', label: 'Allow direct calls', type: 'boolean' },
      { name: 'hasOwnTools', label: 'I bring my own tools', type: 'boolean' },
    ],
  },
  daily_wage_agri: {
    key: 'daily_wage_agri', label: 'Daily Wage & Agriculture', short: 'Mazdoor / Kisaan', icon: Sprout,
    blurb: 'Mazdoor, kisaan, drivers, helpers',
    badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    roles: ['Mazdoor / Labour', 'Kisaan / Farmer', 'Driver / Loader', 'Helper'],
    fields: [
      { name: 'workTypes', label: 'Work types', type: 'tags', placeholder: 'Construction, Loading, Harvesting' },
      { name: 'serviceAreas', label: 'Service areas', type: 'tags', placeholder: 'Landhi, Korangi' },
      { name: 'rateAmount', label: 'Rate (PKR)', type: 'number' },
      { name: 'rateUnit', label: 'Rate type', type: 'select', options: units(['daily', 'per_acre', 'per_trip', 'hourly']) },
      { name: 'availabilityWindow', label: 'Availability window', type: 'text', placeholder: 'Mon–Sat, 7am–6pm' },
      { name: 'directCallAllowed', label: 'Allow direct calls', type: 'boolean' },
    ],
  },
  client: {
    key: 'client', label: 'Client / Employer', short: 'Clients', icon: Briefcase,
    blurb: 'Hire talent or buy services',
    badge: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    roles: ['Client / Employer / Hiring'],
    fields: [
      { name: 'organizationOrBusinessName', label: 'Business / organization', type: 'text', placeholder: 'Optional' },
      { name: 'hiringFocus', label: 'Hiring focus', type: 'tags', placeholder: 'Developers, Tutors, Plumbers' },
      { name: 'typicalBudgetRange', label: 'Typical budget', type: 'text', placeholder: 'PKR 5,000 – 50,000' },
    ],
  },
};

export const CATEGORY_LIST = Object.values(CATEGORY_CONFIG);
export const getCategory = (key) => CATEGORY_CONFIG[key];
export const ALL_ROLES = CATEGORY_LIST.flatMap((c) => c.roles.map((r) => ({ role: r, category: c.key })));

export const defaultRoleDetails = (key) => {
  const out = {};
  (CATEGORY_CONFIG[key]?.fields || []).forEach((f) => {
    out[f.name] = f.type === 'tags' || f.type === 'multiselect' ? [] : f.type === 'boolean' ? false : '';
  });
  return out;
};

/** Merge saved roleDetails over defaults so every control is controlled. */
export const hydrateRoleDetails = (key, saved = {}) => ({ ...defaultRoleDetails(key), ...saved });

/** Client-side required-field check mirroring server rules. Returns { fieldName: message }. */
export const validateRoleDetails = (key, values) => {
  const errors = {};
  (CATEGORY_CONFIG[key]?.fields || []).forEach((f) => {
    if (!f.required) return;
    const v = values[f.name];
    if ((Array.isArray(v) && v.length === 0) || v === '' || v == null) errors[f.name] = `${f.label} is required`;
  });
  return errors;
};

export const deriveSubTags = (key, d = {}) => {
  const src = d.skills || d.subjects || d.specialties || d.workTypes || d.hiringFocus || [];
  return src.slice(0, 6);
};

export const POST_TYPES = [
  { value: 'update', label: 'Update', cls: 'bg-slate-500/15 text-slate-300 border-slate-500/30' },
  { value: 'showcase', label: 'Work Showcase', cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
  { value: 'hiring', label: 'Hiring', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
  { value: 'service', label: 'Service Offer', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' },
  { value: 'help_needed', label: 'Urgent Help', cls: 'bg-danger/15 text-danger border-danger/30' },
];
export const postTypeOf = (v) => POST_TYPES.find((p) => p.value === v) || POST_TYPES[0];

export const AVAILABILITY_STYLES = {
  Available: { dot: 'bg-success', text: 'text-success' },
  Busy: { dot: 'bg-warn', text: 'text-warn' },
  Offline: { dot: 'bg-slate-500', text: 'text-ink-3' },
};

export const APPLICATION_STATUSES = [
  { value: 'pending', label: 'Pending', cls: 'bg-warn/15 text-warn border-warn/30' },
  { value: 'shortlisted', label: 'Shortlisted', cls: 'bg-sky-500/15 text-sky-400 border-sky-500/30' },
  { value: 'interviewing', label: 'Interviewing', cls: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30' },
  { value: 'hired', label: 'Hired', cls: 'bg-success/15 text-success border-success/30' },
  { value: 'rejected', label: 'Rejected', cls: 'bg-danger/15 text-danger border-danger/30' },
];
export const statusOf = (v) => APPLICATION_STATUSES.find((s) => s.value === v) || APPLICATION_STATUSES[0];

export const PRICE_UNITS = [
  { value: 'fixed', label: 'Fixed' }, { value: 'hourly', label: 'Per hour' }, { value: 'daily', label: 'Per day' },
  { value: 'monthly', label: 'Per month' }, { value: 'visit', label: 'Per visit' },
];
export const JOB_TYPES = [
  { value: 'full_time', label: 'Full time' }, { value: 'part_time', label: 'Part time' },
  { value: 'gig_contract', label: 'Gig / Contract' }, { value: 'daily_task', label: 'Daily task' },
];
export const LOCATION_TYPES = [
  { value: 'remote', label: 'Remote' }, { value: 'onsite', label: 'On-site' }, { value: 'hybrid', label: 'Hybrid' },
];
export const JOB_RATE_UNITS = PRICE_UNITS.filter((p) => p.value !== 'visit');

export const CITIES = ['Karachi', 'Lahore', 'Islamabad', 'Rawalpindi', 'Faisalabad', 'Multan', 'Peshawar', 'Quetta', 'Hyderabad', 'Sialkot', 'Gujranwala', 'Sukkur'];

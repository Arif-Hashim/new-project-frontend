export const timeAgo = (d) => {
  if (!d) return '';
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const days = Math.floor(h / 24);
  if (days < 7) return `${days}d`;
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
};

export const formatTime = (d) => new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
export const formatMoney = (n) => `PKR ${Number(n || 0).toLocaleString('en-US')}`;
export const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

export const formatBudget = (j) => {
  const { budgetMin: a, budgetMax: b } = j;
  if (a == null && b == null) return 'Negotiable';
  if (a != null && b != null && a !== b) return `${formatMoney(a)} – ${Number(b).toLocaleString('en-US')}`;
  return formatMoney(a ?? b);
};

/** Drop empty filter values before sending to the API. */
export const clean = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== undefined && v !== null && v !== false));

export const hashColor = (s = '') => {
  const colors = ['bg-indigo-600', 'bg-sky-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-violet-600', 'bg-teal-600'];
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return colors[h % colors.length];
};

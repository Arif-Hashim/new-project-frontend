import { statusOf } from '../../config/roleConfig.js';

export default function StatusBadge({ status }) {
  const s = statusOf(status);
  return <span className={`chip ${s.cls}`}>{s.label}</span>;
}

import { AVAILABILITY_STYLES } from '../../config/roleConfig.js';
import { hashColor, initials } from '../../utils/format.js';

const SIZES = {
  xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base', xl: 'h-24 w-24 md:h-28 md:w-28 text-2xl',
};

export default function Avatar({ src, name, size = 'md', status, online, className = '' }) {
  const dot = status ? AVAILABILITY_STYLES[status]?.dot : online ? 'bg-accent' : null;
  const dotSize = size === 'xl' ? 'h-5 w-5 border-[3px]' : size === 'lg' ? 'h-3.5 w-3.5 border-2' : 'h-2.5 w-2.5 border-2';
  return (
    <span className={`relative inline-flex shrink-0 ${className}`}>
      {src ? (
        <img src={src} alt={name || 'avatar'} loading="lazy" className={`${SIZES[size]} rounded-full object-cover bg-elevated`} />
      ) : (
        <span className={`${SIZES[size]} ${hashColor(name)} rounded-full flex items-center justify-center font-semibold text-white`} aria-label={name}>
          {initials(name)}
        </span>
      )}
      {dot && <span className={`absolute bottom-0 right-0 rounded-full border-bg ${dot} ${dotSize}`} aria-hidden="true" />}
    </span>
  );
}

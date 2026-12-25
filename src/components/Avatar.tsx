import {useState} from 'react';
import {getInitials} from '../data/store';

interface AvatarProps {
  name: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-[11px]',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
};

const TONES = [
  'bg-navy-100 text-navy-900',
  'bg-lavender-100 text-lavender-700',
  'bg-[#E6EEF8] text-[#1D3557]',
  'bg-[#ECE7F8] text-[#4A3599]',
];

function toneForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i)) % TONES.length;
  }
  return TONES[hash];
}

export function Avatar({name, src, size = 'md', className = ''}: AvatarProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover object-top shrink-0 border border-slate-200/80 ${className}`}
      />
    );
  }

  return (
    <div
      aria-label={name}
      className={`${SIZE_CLASSES[size]} ${toneForName(name)} rounded-full shrink-0 flex items-center justify-center font-semibold tracking-tight border border-white/60 ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}

import type { LucideIcon, LucideProps } from 'lucide-react';

export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | number;
export type IconTone = 'current' | 'primary' | 'secondary' | 'muted' | 'success' | 'danger' | 'warning' | 'white';

const SIZE_MAP: Record<string, number> = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 24,
  '2xl': 28,
  '3xl': 32,
};

const TONE_MAP: Record<IconTone, string> = {
  current: 'text-current',
  primary: 'text-primary-600',
  secondary: 'text-primary-700',
  muted: 'text-slate-500',
  success: 'text-emerald-600',
  danger: 'text-rose-600',
  warning: 'text-amber-500',
  white: 'text-white',
};

export interface IconProps extends Omit<LucideProps, 'size'> {
  icon: LucideIcon;
  size?: IconSize;
  tone?: IconTone;
  label?: string;
}

export default function Icon({
  icon: IconComponent,
  size = 'md',
  tone = 'current',
  strokeWidth = 2,
  className = '',
  label,
  ...props
}: IconProps) {
  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] ?? 18;
  const toneClass = TONE_MAP[tone] ?? '';
  const isAccessible = Boolean(label);

  return (
    <IconComponent
      size={pixelSize}
      strokeWidth={strokeWidth}
      className={`shrink-0 ${toneClass} ${className}`.trim()}
      aria-hidden={!isAccessible}
      aria-label={label}
      role={isAccessible ? 'img' : undefined}
      {...props}
    />
  );
}

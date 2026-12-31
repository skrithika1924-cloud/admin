import { cn } from '../../utils/formatters';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-brand text-white hover:bg-brand-hover focus:ring-brand/30 shadow-sm',
  navy: 'bg-navy text-white hover:bg-navy-700 focus:ring-navy/30 shadow-sm',
  oxro: 'bg-[#0057FF] text-white hover:bg-[#0046D1] focus:ring-blue-400/40 shadow-md shadow-blue-500/25',
  oxroDark: 'bg-gradient-to-r from-[#0034CC] to-[#0066FF] text-white hover:from-[#002AA8] hover:to-[#0055DB] focus:ring-blue-500/40 shadow-md shadow-blue-700/25',
  support: 'bg-support text-white hover:bg-support-hover focus:ring-support/30 shadow-sm',
  danger: 'bg-status-danger text-white hover:bg-red-700 focus:ring-red-500/30 shadow-sm',
  warning: 'bg-status-warning text-white hover:bg-amber-600 focus:ring-amber-400/30 shadow-sm',
  outline:
    'bg-white border border-borderline text-ink hover:bg-slate-50 focus:ring-brand/20',
  ghost: 'bg-transparent text-ink-secondary hover:bg-slate-100 hover:text-ink',
};

const SIZES = {
  xs: 'px-2.5 py-1.5 text-xs rounded-lg gap-1.5',
  sm: 'px-3 py-2 text-xs font-medium rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-sm font-medium rounded-xl gap-2',
  lg: 'px-5 py-3 text-sm font-semibold rounded-xl gap-2',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-150 focus:outline-none focus:ring-2 disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
}

import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../utils/formatters';

const ACCENTS = {
  blue: 'bg-brand-light text-brand',
  navy: 'bg-navy-50 text-navy',
  green: 'bg-support-light text-support',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-status-danger',
  purple: 'bg-purple-50 text-purple-600',
};

export default function StatCard({
  title,
  value,
  change,
  changeType = 'up',
  subtitle,
  icon: Icon,
  accent = 'blue',
  className = '',
}) {
  return (
    <div
      className={cn(
        'card-surface p-5 hover:shadow-cardHover transition-all duration-200 flex flex-col justify-between gap-3',
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-secondary truncate">
            {title}
          </p>
          <p className="text-2xl font-bold text-ink mt-1.5 tracking-tight">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center shrink-0',
              ACCENTS[accent] || ACCENTS.blue
            )}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
      {(change || subtitle) && (
        <div className="flex items-center gap-2 text-xs">
          {change && (
            <span
              className={cn(
                'inline-flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full',
                changeType === 'up'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-red-50 text-red-700'
              )}
            >
              {changeType === 'up' ? (
                <TrendingUp className="w-3 h-3" />
              ) : (
                <TrendingDown className="w-3 h-3" />
              )}
              {change}
            </span>
          )}
          {subtitle && <span className="text-ink-secondary truncate">{subtitle}</span>}
        </div>
      )}
    </div>
  );
}

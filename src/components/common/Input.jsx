import { forwardRef } from 'react';
import { cn } from '../../utils/formatters';

const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    icon: Icon,
    rightElement,
    className = '',
    containerClassName = '',
    type = 'text',
    ...props
  },
  ref
) {
  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-ink">
          {label}
          {props.required && <span className="text-status-danger ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            'w-full rounded-xl border border-borderline bg-white px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-muted transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:bg-slate-50 disabled:text-ink-secondary',
            Icon && 'pl-10',
            rightElement && 'pr-10',
            error && 'border-status-danger focus:border-status-danger focus:ring-red-200',
            className
          )}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="text-xs text-status-danger font-medium">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-ink-secondary">{helperText}</p>
      )}
    </div>
  );
});

export default Input;

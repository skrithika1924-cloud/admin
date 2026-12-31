import { forwardRef } from 'react';
import { cn } from '../../utils/formatters';

const Select = forwardRef(function Select(
  {
    label,
    error,
    options = [],
    placeholder,
    className = '',
    containerClassName = '',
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
      <select
        ref={ref}
        className={cn(
          'w-full rounded-xl border border-borderline bg-white px-3.5 py-2.5 text-sm text-ink transition focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15 disabled:bg-slate-50',
          error && 'border-status-danger focus:border-status-danger focus:ring-red-200',
          className
        )}
        {...props}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((opt) => {
          const val = typeof opt === 'object' ? opt.value : opt;
          const lbl = typeof opt === 'object' ? opt.label : opt;
          return (
            <option key={val} value={val}>
              {lbl}
            </option>
          );
        })}
      </select>
      {error && <p className="text-xs text-status-danger font-medium">{error}</p>}
    </div>
  );
});

export default Select;

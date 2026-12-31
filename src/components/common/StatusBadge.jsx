import { cn } from '../../utils/formatters';

const COLOR_MAP = {
  // Green / Success
  active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  resolved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  processed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  settled: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  online: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  sent: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  satisfied: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'approved by admin': 'bg-emerald-50 text-emerald-700 border-emerald-200',

  // Blue / Info
  preparing: 'bg-blue-50 text-blue-700 border-blue-200',
  'ready for pickup': 'bg-sky-50 text-sky-700 border-sky-200',
  'out for delivery': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'on delivery': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'in progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'in assistance': 'bg-blue-50 text-blue-700 border-blue-200',
  forwarded: 'bg-blue-50 text-blue-700 border-blue-200',
  'forwarded to admin': 'bg-blue-50 text-blue-700 border-blue-200',
  scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
  opened: 'bg-blue-50 text-blue-700 border-blue-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200',

  // Amber / Warning
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'under review': 'bg-amber-50 text-amber-700 border-amber-200',
  'docs pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'documents requested': 'bg-amber-50 text-amber-700 border-amber-200',
  'documents pending': 'bg-amber-50 text-amber-700 border-amber-200',
  'pending settlement': 'bg-amber-50 text-amber-700 border-amber-200',
  'on hold': 'bg-amber-50 text-amber-700 border-amber-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  open: 'bg-amber-50 text-amber-700 border-amber-200',
  neutral: 'bg-amber-50 text-amber-700 border-amber-200',
  unread: 'bg-amber-50 text-amber-700 border-amber-200',

  // Red / Danger
  rejected: 'bg-red-50 text-red-700 border-red-200',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  critical: 'bg-red-50 text-red-700 border-red-200',
  high: 'bg-orange-50 text-orange-700 border-orange-200',
  escalated: 'bg-red-50 text-red-700 border-red-200',
  unsatisfied: 'bg-red-50 text-red-700 border-red-200',

  // Slate / Neutral
  inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  offline: 'bg-slate-100 text-slate-600 border-slate-200',
  expired: 'bg-slate-100 text-slate-600 border-slate-200',
  closed: 'bg-slate-100 text-slate-600 border-slate-200',
  refunded: 'bg-purple-50 text-purple-700 border-purple-200',
};

export default function StatusBadge({ status, className = '' }) {
  const key = String(status || '').trim().toLowerCase();
  const styles = COLOR_MAP[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap',
        styles,
        className
      )}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {status}
    </span>
  );
}

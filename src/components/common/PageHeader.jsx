import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
  breadcrumbs = [],
  actions,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
      <div className="min-w-0">
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-xs text-ink-secondary mb-1.5 flex-wrap">
            {breadcrumbs.map((item, idx) => (
              <span key={item.label} className="inline-flex items-center gap-1.5">
                {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />}
                {item.to ? (
                  <Link
                    to={item.to}
                    className="hover:text-brand transition font-medium"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <span className="text-ink font-medium">{item.label}</span>
                )}
              </span>
            ))}
          </nav>
        )}
        <h1 className="text-2xl font-bold text-ink tracking-tight">{title}</h1>
        {subtitle && (
          <p className="text-sm text-ink-secondary mt-1">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2.5 flex-wrap shrink-0">{actions}</div>
      )}
    </div>
  );
}

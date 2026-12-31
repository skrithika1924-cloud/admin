import { NavLink } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react';
import oxroLogo from '../../assets/oxro-logo.jpg';
import { cn } from '../../utils/formatters';

export default function Sidebar({
  variant = 'admin', // 'admin' | 'support'
  navItems = [],
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
  user,
}) {
  const isSupport = variant === 'support';

  const bgClass = isSupport ? 'bg-[#0B4F32]' : 'bg-navy';
  const borderClass = isSupport ? 'border-white/10' : 'border-white/10';
  const activeClass = isSupport
    ? 'bg-support text-white shadow-sm'
    : 'bg-brand text-white shadow-sm';
  const hoverClass = isSupport
    ? 'text-emerald-100/85 hover:bg-white/10 hover:text-white'
    : 'text-slate-300 hover:bg-white/10 hover:text-white';

  const renderContent = (isMobile = false) => (
    <div className={cn('flex flex-col h-full text-white', bgClass)}>
      {/* Brand */}
      <div
        className={cn(
          'flex items-center justify-between h-16 px-4 border-b shrink-0',
          borderClass
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={oxroLogo}
            alt="Oxro logo"
            className="w-9 h-9 rounded-xl object-cover shrink-0 shadow-sm ring-1 ring-white/20"
          />
          {(!collapsed || isMobile) && (
            <div className="min-w-0 leading-tight">
              <p className="text-base font-bold tracking-tight truncate">Oxro</p>
              <p
                className={cn(
                  'text-[10px] font-semibold uppercase tracking-widest',
                  isSupport ? 'text-emerald-300' : 'text-sky-300'
                )}
              >
                {isSupport ? 'Support Portal' : 'Admin Portal'}
              </p>
            </div>
          )}
        </div>
        {isMobile ? (
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-white/75 hover:bg-white/10 hover:text-white"
            aria-label="Close navigation"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="p-1.5 rounded-lg text-white/70 hover:bg-white/10 hover:text-white transition hidden lg:inline-flex"
            aria-label="Toggle sidebar"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => isMobile && onCloseMobile?.()}
              title={collapsed && !isMobile ? item.label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-150',
                  collapsed && !isMobile && 'justify-center px-2',
                  isActive ? activeClass : hoverClass
                )
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {(!collapsed || isMobile) && (
                <span className="truncate">{item.label}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer user card + logout */}
      <div className={cn('p-3 border-t shrink-0 space-y-2', borderClass)}>
        {(!collapsed || isMobile) && user && (
          <div className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl bg-white/5">
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                isSupport ? 'bg-emerald-400/20 text-emerald-100' : 'bg-sky-400/20 text-sky-100'
              )}
            >
              {user.name
                ?.split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold truncate">{user.name}</p>
              <p className="text-[11px] text-white/60 truncate">{user.title || user.role}</p>
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:bg-red-500/20 hover:text-red-100 transition',
            collapsed && !isMobile && 'justify-center px-2'
          )}
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside
        className={cn(
          'hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 shadow-lg',
          collapsed ? 'w-[72px]' : 'w-[252px]'
        )}
      >
        {renderContent(false)}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-navy-900/50 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[264px] max-w-[85vw] h-full shadow-2xl z-10">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

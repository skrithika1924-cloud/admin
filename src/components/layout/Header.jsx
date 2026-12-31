import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Shield,
  Headphones,
  CheckCircle2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../utils/formatters';

const MOCK_ALERTS = {
  support: [
    { id: 1, title: 'New Critical Query QRY-404', time: '4 mins ago', type: 'danger' },
    { id: 2, title: 'Refund REF-501 awaiting review', time: '18 mins ago', type: 'warning' },
    { id: 3, title: 'Ticket TKT-804 marked resolved', time: '2 hrs ago', type: 'success' },
  ],
  admin: [
    { id: 1, title: 'Refund REF-504 escalated (₹765)', time: '12 mins ago', type: 'warning' },
    { id: 2, title: 'Restaurant KYC ready for Crust & Fire', time: '45 mins ago', type: 'info' },
    { id: 3, title: 'Daily settlement completed (₹1.48L)', time: '3 hrs ago', type: 'success' },
  ],
};

export default function Header({
  variant = 'admin',
  user,
  onOpenMobileMenu,
  onLogout,
  collapsed = false,
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  const isSupport = variant === 'support';
  const alerts = MOCK_ALERTS[variant] || [];

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const iconFor = (type) => {
    if (type === 'danger') return <AlertCircle className="w-4 h-4 text-status-danger shrink-0" />;
    if (type === 'warning') return <Clock className="w-4 h-4 text-status-warning shrink-0" />;
    return <CheckCircle2 className="w-4 h-4 text-status-success shrink-0" />;
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-borderline px-4 sm:px-6 flex items-center justify-between gap-4 transition-all duration-200',
        collapsed ? 'lg:ml-[72px]' : 'lg:ml-[252px]'
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-xl text-ink-secondary hover:bg-slate-100 hover:text-ink"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border',
            isSupport
              ? 'bg-support-light text-support border-emerald-200'
              : 'bg-navy-50 text-navy border-navy-100'
          )}
        >
          {isSupport ? (
            <Headphones className="w-3.5 h-3.5" />
          ) : (
            <Shield className="w-3.5 h-3.5" />
          )}
          <span className="hidden sm:inline">
            {isSupport ? 'Customer & Ops Support' : 'Executive Admin Workspace'}
          </span>
          <span className="sm:hidden">{isSupport ? 'Support' : 'Admin'}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Notification panel */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((p) => !p);
              setProfileOpen(false);
            }}
            className="relative p-2 rounded-xl text-ink-secondary hover:bg-slate-100 hover:text-ink transition"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span
              className={cn(
                'w-2 h-2 rounded-full absolute top-2 right-2 ring-2 ring-white',
                isSupport ? 'bg-support' : 'bg-status-danger'
              )}
            />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-borderline shadow-modal overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-borderline flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">Notifications</p>
                <span className="text-[11px] font-medium text-ink-secondary">
                  {alerts.length} new
                </span>
              </div>
              <div className="divide-y divide-borderline max-h-72 overflow-y-auto">
                {alerts.map((a) => (
                  <div
                    key={a.id}
                    className="px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition"
                  >
                    {iconFor(a.type)}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-ink leading-snug">
                        {a.title}
                      </p>
                      <p className="text-[11px] text-ink-secondary mt-0.5">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-2.5 bg-slate-50 border-t border-borderline text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate(isSupport ? '/support/queries' : '/admin/notifications');
                  }}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  View all activity
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Profile dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((p) => !p);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-xl border border-transparent hover:border-borderline hover:bg-slate-50 transition"
          >
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white',
                isSupport ? 'bg-support' : 'bg-navy'
              )}
            >
              {user?.name
                ?.split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2) || 'QB'}
            </div>
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-semibold text-ink">{user?.name || 'User'}</p>
              <p className="text-[11px] text-ink-secondary capitalize">{user?.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-ink-muted hidden md:block" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-borderline shadow-modal overflow-hidden z-40">
              <div className="px-4 py-3 border-b border-borderline">
                <p className="text-sm font-semibold text-ink truncate">{user?.name}</p>
                <p className="text-xs text-ink-secondary truncate">{user?.email}</p>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate(isSupport ? '/support/dashboard' : '/admin/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-ink rounded-lg hover:bg-slate-50"
                >
                  <User className="w-4 h-4 text-ink-secondary" />
                  {isSupport ? 'Workspace Overview' : 'Security & Settings'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-status-danger rounded-lg hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

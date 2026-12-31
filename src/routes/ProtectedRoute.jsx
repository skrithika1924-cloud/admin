import { useState } from 'react';
import { Navigate, useLocation, Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ShieldAlert,
  ArrowLeft,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import oxroLogo from '../assets/oxro-logo.jpg';
import { useAuth } from '../context/AuthContext';
import {
  getHomeRouteForRole,
  getLoginRouteForRole,
  hasPermission,
} from '../utils/permissions';
import { LoadingSpinner } from '../components/common/Loading';
import Button from '../components/common/Button';

function FirstTimePasswordGate({ user }) {
  const { completeFirstTimePassword, logout } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const hasLength = newPassword.length >= 8;
  const hasUpper = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const matches = newPassword && newPassword === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!hasLength || !hasUpper || !hasNumber) {
      setError('Password must meet all security requirements below.');
      return;
    }
    if (!matches) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await completeFirstTimePassword(newPassword);
      toast.success('Your permanent password is set! Welcome to oxro.');
    } catch (err) {
      setError(err.message || 'Could not update password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
      <div className="card-surface max-w-md w-full p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={oxroLogo}
              alt="oxro logo"
              className="w-10 h-10 rounded-xl object-cover shadow-sm"
            />
            <div>
              <p className="text-base font-bold text-ink leading-tight">oxro</p>
              <p className="text-[11px] font-semibold text-support uppercase tracking-wider">
                One-Time Setup
              </p>
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-ink">Create Your Permanent Password</h2>
          <p className="text-xs text-ink-secondary leading-relaxed">
            Welcome, <strong className="text-ink">{user?.name}</strong>! You signed in with an
            auto-generated temporary password. Set your own password once to activate your account.
          </p>
        </div>

        {/* Locked Permanent ID */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-borderline text-xs">
          <span className="text-ink-secondary flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-brand" />
            Permanent ID (Locked)
          </span>
          <code className="font-mono font-bold text-navy">{user?.id}</code>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-status-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">New Permanent Password</label>
            <div className="relative">
              <input
                type={showNew ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Create a strong password"
                className="w-full h-11 rounded-xl border border-borderline px-3.5 pr-10 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                required
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-ink">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full h-11 rounded-xl border border-borderline px-3.5 pr-10 text-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                required
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-borderline space-y-1.5 text-[11px]">
            {[
              { ok: hasLength, text: 'At least 8 characters' },
              { ok: hasUpper, text: 'At least one uppercase letter (A–Z)' },
              { ok: hasNumber, text: 'At least one number (0–9)' },
              { ok: matches, text: 'Passwords match' },
            ].map((rule) => (
              <p
                key={rule.text}
                className={`flex items-center gap-2 font-medium ${
                  rule.ok ? 'text-status-success' : 'text-ink-muted'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                {rule.text}
              </p>
            ))}
          </div>

          <Button
            type="submit"
            variant="support"
            size="lg"
            loading={submitting}
            className="w-full"
          >
            Save Password &amp; Enter Portal
          </Button>
        </form>

        <button
          type="button"
          onClick={logout}
          className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-status-danger transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out instead
        </button>
      </div>
    </div>
  );
}

export default function ProtectedRoute({
  children,
  allowedRole,
  requiredPermission,
}) {
  const { isAuthenticated, user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas">
        <LoadingSpinner label="Verifying access..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={getLoginRouteForRole(allowedRole)}
        state={{ from: location }}
        replace
      />
    );
  }

  const roleMismatch = allowedRole && user?.role !== allowedRole;
  const permMissing =
    requiredPermission && !hasPermission(user, requiredPermission);

  if (roleMismatch || permMissing) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <div className="card-surface max-w-md w-full p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-red-50 text-status-danger flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h2 className="text-xl font-bold text-ink">Access Denied (403)</h2>
          <p className="text-sm text-ink-secondary mt-2 leading-relaxed">
            Your current role (<strong className="capitalize text-ink">{user?.role}</strong>) does
            not have permission to view this portal or resource. Role-based permissions are
            strictly enforced.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
            <Link
              to={getHomeRouteForRole(user?.role)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-navy text-white text-sm font-medium hover:bg-navy-700 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Return to My Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Enforce one-time password creation for newly created Support/Staff members
  if (user?.mustChangePassword) {
    return <FirstTimePasswordGate user={user} />;
  }

  return children;
}

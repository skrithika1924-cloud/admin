import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  Headphones,
  Shield,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Zap,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import oxroLogo from '../../assets/oxro-logo.jpg';
import oxroHero from '../../assets/oxro-login-hero.jpg';
import AdminShowcasePanel from './AdminShowcasePanel';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/permissions';

const ROLE_CONFIG = {
  [ROLES.SUPPORT]: {
    label: 'Support',
    badge: 'Support Desk',
    subtitle: 'Manage customer queries, live orders, refunds, and tickets.',
    emailPlaceholder: 'support@oxro.com',
    demoEmail: 'support@oxro.com',
    demoPassword: 'Password@123',
    redirect: '/support/dashboard',
    cta: 'Continue to Support',
    accentText: 'text-[#0057FF]',
    focusRing: 'focus:border-[#0057FF] focus:ring-[#0057FF]/[0.12]',
    btnClass:
      'bg-[#0057FF] hover:bg-[#0046D6] shadow-[0_12px_28px_-8px_rgba(0,87,255,0.55)]',
    overlayTint: 'bg-[#0044FF]/0',
    headline: 'Every order resolved, effortlessly.',
    caption: 'Fast, real-time support tools for customers, kitchens, and delivery partners.',
    stats: [
      { icon: Clock, value: '2.4 min', label: 'Avg. first reply' },
      { icon: CheckCircle2, value: '94.8%', label: 'Resolved today' },
    ],
  },
  [ROLES.ADMIN]: {
    label: 'Admin',
    badge: 'Admin Console',
    subtitle: 'Oversee revenue, restaurants, riders, approvals, and staff.',
    emailPlaceholder: 'admin@oxro.com',
    demoEmail: 'admin@oxro.com',
    demoPassword: 'Password@123',
    redirect: '/admin/dashboard',
    cta: 'Continue to Admin',
    accentText: 'text-[#0034B8]',
    focusRing: 'focus:border-[#0034B8] focus:ring-[#0034B8]/[0.12]',
    btnClass:
      'bg-gradient-to-r from-[#0029A8] to-[#0057FF] hover:from-[#00218A] hover:to-[#0046D6] shadow-[0_12px_28px_-8px_rgba(0,41,168,0.55)]',
    overlayTint: 'bg-[#001860]/[0.28]',
    headline: 'Built to run oxro at full speed.',
    caption: 'Unified command over finance, settlements, partner KYC, and platform controls.',
    stats: [],
  },
};

export default function PortalHome() {
  const [selectedRole, setSelectedRole] = useState(ROLES.SUPPORT);
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const cfg = ROLE_CONFIG[selectedRole];
  const isAdmin = selectedRole === ROLES.ADMIN;

  const {
    register,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
      remember: true,
    },
  });

  const handleRoleSwitch = (role) => {
    if (role === selectedRole) return;
    setSelectedRole(role);
    setServerError('');
    setValue('email', '');
    setValue('password', '');
    clearErrors();
  };

  const handleFillDemo = () => {
    setValue('email', cfg.demoEmail, { shouldValidate: true });
    setValue('password', cfg.demoPassword, { shouldValidate: true });
    setServerError('');
    toast.success(`Loaded ${cfg.label} demo credentials`);
  };

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login({
        email: values.email,
        password: values.password,
        expectedRole: selectedRole,
        remember: values.remember,
      });
      toast.success(`Welcome to oxro ${cfg.badge}`);
      navigate(cfg.redirect, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Authentication failed.');
      toast.error(err.message || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FFFFFF] flex flex-col lg:flex-row">
      {/* LEFT: Minimal High-Craft Sign-In Column */}
      <div className="w-full lg:w-[46%] xl:w-[43%] flex flex-col justify-between px-6 sm:px-12 xl:px-16 py-7 min-h-screen lg:min-h-0 lg:h-screen lg:overflow-y-auto">
        {/* Top Brand Lockup */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={oxroLogo}
              alt="oxro logo"
              className="w-9 h-9 rounded-xl object-cover shadow-[0_6px_16px_-4px_rgba(0,87,255,0.4)]"
            />
            <div className="leading-none">
              <div className="flex items-baseline gap-0.5">
                <span className="text-[21px] font-extrabold tracking-tight text-[#081533]">
                  oxro
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00] inline-block" />
              </div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-slate-400 uppercase mt-0.5">
                Operations
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
            {cfg.badge}
          </span>
        </header>

        {/* Centered Form */}
        <main className="w-full max-w-[376px] mx-auto my-auto py-8 space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-[30px] font-extrabold tracking-[-0.025em] text-[#081533] leading-tight">
              Sign in to oxro
            </h1>
          </div>

          {/* Animated Sliding Pill Role Selector */}
          <div
            role="tablist"
            aria-label="Choose account role"
            className="relative grid grid-cols-2 p-1 rounded-2xl bg-[#F1F5F9] border border-slate-200/80"
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-[0_2px_10px_-2px_rgba(8,21,51,0.12)] ring-1 ring-slate-200/70 transition-transform duration-300 ease-out ${
                isAdmin ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            {[
              { role: ROLES.SUPPORT, label: 'Support', Icon: Headphones },
              { role: ROLES.ADMIN, label: 'Admin', Icon: Shield },
            ].map(({ role, label, Icon }) => {
              const active = selectedRole === role;
              return (
                <button
                  key={role}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleRoleSwitch(role)}
                  className={`relative z-10 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-[13.5px] font-semibold transition-colors duration-200 ${
                    active ? 'text-[#081533]' : 'text-slate-500 hover:text-[#081533]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-colors duration-200 ${
                      active ? ROLE_CONFIG[role].accentText : 'text-slate-400'
                    }`}
                  />
                  <span>{label}</span>
                  {active && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#FF7A00]" />
                  )}
                </button>
              );
            })}
          </div>

          {serverError && (
            <div className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-600">
              {serverError}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-[12.5px] font-semibold text-[#081533]">
                Work email
              </label>
              <div className="relative group">
                <Mail className="w-4 h-4 text-slate-400 group-focus-within:text-[#0057FF] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  autoComplete="username"
                  placeholder={
                    isAdmin ? cfg.emailPlaceholder : 'OXR-SUP-101 or support@oxro.com'
                  }
                  className={`w-full h-[46px] pl-10 pr-4 rounded-xl border border-slate-200 bg-[#FAFCFF] text-sm text-[#081533] placeholder:text-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-4 ${cfg.focusRing} ${
                    errors.email ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
                  }`}
                  {...register('email', {
                    required: isAdmin
                      ? 'Email address is required'
                      : 'Support ID or email is required',
                  })}
                />
              </div>
              {errors.email && (
                <p className="text-xs font-medium text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-[12.5px] font-semibold text-[#081533]">
                  Password
                </label>
                <Link
                  to={`/forgot-password?portal=${selectedRole}`}
                  className={`text-xs font-semibold hover:underline ${cfg.accentText}`}
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative group">
                <Lock className="w-4 h-4 text-slate-400 group-focus-within:text-[#0057FF] transition-colors absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className={`w-full h-[46px] pl-10 pr-11 rounded-xl border border-slate-200 bg-[#FAFCFF] text-sm text-[#081533] placeholder:text-slate-400 transition-all focus:bg-white focus:outline-none focus:ring-4 ${cfg.focusRing} ${
                    errors.password ? 'border-red-400 focus:border-red-500 focus:ring-red-100' : ''
                  }`}
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-[#081533] hover:bg-slate-100 transition"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-red-500">{errors.password.message}</p>
              )}
            </div>

            <div className="flex items-center justify-between pt-0.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-slate-300 text-[#0057FF] focus:ring-[#0057FF]"
                  {...register('remember')}
                />
                Remember me
              </label>

              <button
                type="button"
                onClick={handleFillDemo}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C24A00] bg-[#FFF3EB] hover:bg-[#FFE6D6] border border-[#FFD4B8] px-2.5 py-1 rounded-full transition"
              >
                <Zap className="w-3 h-3 fill-current" />
                Use demo
              </button>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`group w-full h-[48px] rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed mt-1 ${cfg.btnClass}`}
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                  Signing you in...
                </>
              ) : (
                <>
                  {cfg.cta}
                  <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Compact Credential Line */}
          <p className="text-center text-[11px] text-slate-400">
            <span className="font-semibold text-slate-500">{cfg.demoEmail}</span>
            <span className="mx-1.5">•</span>
            <span>{cfg.demoPassword}</span>
          </p>
        </main>

        {/* Bottom Status Footer */}
        <footer className="flex items-center justify-between text-[11px] text-slate-400">
          <span>© 2026 oxro Technologies</span>
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            All systems live
          </span>
        </footer>
      </div>

      {/* RIGHT: Distinct Showcase Panel per Role */}
      <div className="hidden lg:block lg:w-[54%] xl:w-[57%] h-screen p-3.5 xl:p-4">
        {isAdmin ? (
          <AdminShowcasePanel />
        ) : (
          <div className="relative w-full h-full rounded-[28px] overflow-hidden shadow-[0_24px_60px_-20px_rgba(0,48,180,0.4)] bg-[#0057FF]">
            {/* Bespoke 3D Food Delivery Artwork for Support */}
            <img
              src={oxroHero}
              alt="oxro food delivery showcase"
              className="w-full h-full object-cover object-center transition-transform duration-700 scale-[1.01]"
            />

            {/* Clean bottom gradient scrim for razor-sharp text legibility */}
            <div className="absolute inset-x-0 bottom-0 h-[52%] bg-gradient-to-t from-[#001854]/85 via-[#00288A]/35 to-transparent pointer-events-none" />

            {/* Subtle top vignette */}
            <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#002070]/25 to-transparent pointer-events-none" />

            {/* Top-Left Glass Portal Pill */}
            <div className="absolute top-7 left-7 right-7 flex items-center justify-between">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold tracking-wide shadow-sm">
                <span className="w-2 h-2 rounded-full bg-[#FF7A00] shadow-[0_0_8px_#FF7A00]" />
                {cfg.badge}
              </div>
            </div>

            {/* Bottom Editorial Content + Frosted Micro Stats */}
            <div className="absolute inset-x-0 bottom-0 p-8 xl:p-11 flex flex-col gap-5 text-white">
              <div className="max-w-lg space-y-2">
                <h2 className="text-3xl xl:text-[38px] font-extrabold tracking-[-0.025em] leading-[1.12] drop-shadow-sm">
                  {cfg.headline}
                </h2>
                <p className="text-sm xl:text-[15px] text-white/85 leading-relaxed max-w-md">
                  {cfg.caption}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {cfg.stats.map((st) => {
                  const Icon = st.icon;
                  return (
                    <div
                      key={st.label}
                      className="inline-flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-white/[0.14] backdrop-blur-xl border border-white/25 shadow-lg"
                    >
                      <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 text-[#FFD0A6]" />
                      </div>
                      <div className="leading-tight">
                        <p className="text-base font-bold tracking-tight">{st.value}</p>
                        <p className="text-[11px] text-white/75">{st.label}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

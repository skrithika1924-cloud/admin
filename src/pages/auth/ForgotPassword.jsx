import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import oxroLogo from '../../assets/oxro-logo.jpg';
import { authService } from '../../services/authService';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

export default function ForgotPassword() {
  const [searchParams] = useSearchParams();
  const portal = searchParams.get('portal') === 'admin' ? 'admin' : 'support';
  const [submittedEmail, setSubmittedEmail] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const isAdmin = portal === 'admin';
  const backLink = isAdmin ? '/admin/login' : '/support/login';

  const onSubmit = async ({ email }) => {
    try {
      await authService.requestPasswordReset(email, portal);
      setSubmittedEmail(email);
      toast.success('Password reset link sent!');
    } catch (err) {
      toast.error(err.message || 'Could not process request.');
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
      <div className="card-surface max-w-md w-full p-8 space-y-6">
        <div className="flex items-center gap-3">
          <img
            src={oxroLogo}
            alt="Oxro logo"
            className="w-11 h-11 rounded-2xl object-cover shadow-sm"
          />
          <div>
            <p className="text-lg font-bold text-ink leading-tight">Oxro</p>
            <p className={`text-[11px] font-semibold uppercase tracking-wider ${isAdmin ? 'text-navy' : 'text-support'}`}>
              {isAdmin ? 'Admin Portal' : 'Support Portal'}
            </p>
          </div>
        </div>

        {submittedEmail ? (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 text-status-success text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5" />
              Reset Link Sent
            </div>
            <h2 className="text-xl font-bold text-ink">Check your inbox</h2>
            <p className="text-sm text-ink-secondary leading-relaxed">
              If an account exists for <strong className="text-ink">{submittedEmail}</strong>,
              we have sent password recovery instructions. Please check your spam folder if it
              does not arrive within a few minutes.
            </p>
            <Link to={backLink} className="block pt-2">
              <Button variant={isAdmin ? 'navy' : 'support'} className="w-full">
                <ArrowLeft className="w-4 h-4" />
                Back to {isAdmin ? 'Admin' : 'Support'} Login
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <div>
              <h2 className="text-2xl font-bold text-ink tracking-tight">
                Reset Your Password
              </h2>
              <p className="text-sm text-ink-secondary mt-1">
                Enter your {isAdmin ? 'Administrator' : 'Support'} email address to receive
                recovery instructions.
              </p>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <Input
                label="Registered Email Address"
                type="email"
                icon={Mail}
                placeholder={isAdmin ? 'admin@oxro.com' : 'support@oxro.com'}
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email address is required',
                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                    message: 'Please enter a valid email address',
                  },
                })}
              />

              <Button
                type="submit"
                variant={isAdmin ? 'navy' : 'support'}
                size="lg"
                loading={isSubmitting}
                className="w-full"
              >
                Send Reset Instructions
              </Button>
            </form>

            <div className="text-center pt-1">
              <Link
                to={backLink}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-ink"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Return to {isAdmin ? 'Admin' : 'Support'} Sign In
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

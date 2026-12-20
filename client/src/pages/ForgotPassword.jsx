import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CircleAlert, LoaderCircle } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthLoader from '../components/auth/AuthLoader';
import PasswordInput from '../components/auth/PasswordInput';
import {
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authLinkClass,
  authPrimaryButtonClass,
  textLinkClass,
} from '../components/auth/formStyles';
import { useAuth } from '../hooks/useAuth';
import { useCountdown } from '../hooks/useCountdown';
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { forgotPasswordEmailSchema, resetPasswordSchema } from '../lib/authSchemas';

const EMAIL_FIELDS = new Set(['email']);
const RESET_FIELDS = new Set(['otp', 'newPassword']);

export default function ForgotPassword() {
  const { status, forgotPassword, resetPassword } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState('email');
  const [pendingEmail, setPendingEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [resetError, setResetError] = useState('');
  const [isResending, setIsResending] = useState(false);
  const { seconds, start: startCountdown, stop: stopCountdown } = useCountdown();

  const {
    register: registerEmail,
    handleSubmit: handleEmailSubmit,
    setError: setEmailFieldError,
    clearErrors: clearEmailErrors,
    formState: { errors: emailErrors, isSubmitting: isSendingEmail },
  } = useForm({
    resolver: zodResolver(forgotPasswordEmailSchema),
    defaultValues: { email: '' },
    mode: 'onTouched',
  });

  const {
    register: registerReset,
    handleSubmit: handleResetSubmit,
    setError: setResetFieldError,
    clearErrors: clearResetErrors,
    reset: resetResetForm,
    formState: { errors: resetErrors, isSubmitting: isResetting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: '', newPassword: '' },
    mode: 'onTouched',
  });

  if (status === 'loading') {
    return <AuthLoader />;
  }

  if (status === 'authenticated') {
    return <Navigate to="/home" replace />;
  }

  const emailMessage = (error) =>
    error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

  const onRequestReset = async (values) => {
    setEmailError('');
    clearEmailErrors();
    try {
      const email = values.email.trim().toLowerCase();
      await forgotPassword({ email });
      setPendingEmail(email);
      resetResetForm({ otp: '', newPassword: '' });
      setResetError('');
      setStep('reset');
      startCountdown(60);
      toast.success('If an account with that email exists, a reset code has been sent.');
    } catch (error) {
      const message = emailMessage(error);
      const issues =
        error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasFieldIssue = false;
      let hasUnmappedIssue = false;
      for (const issue of issues) {
        if (EMAIL_FIELDS.has(issue.field)) {
          setEmailFieldError(issue.field, { type: 'server', message: issue.message });
          hasFieldIssue = true;
        } else {
          hasUnmappedIssue = true;
        }
      }
      if (!hasFieldIssue || hasUnmappedIssue) setEmailError(message);
      toast.error(message);
    }
  };

  const onResetPassword = async (values) => {
    setResetError('');
    clearResetErrors();
    try {
      await resetPassword({
        email: pendingEmail,
        otp: values.otp.trim(),
        newPassword: values.newPassword,
      });
      toast.success('Password reset. Log in with your new password.');
      navigate('/login', { replace: true });
    } catch (error) {
      const message = emailMessage(error);
      const issues =
        error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasFieldIssue = false;
      let hasUnmappedIssue = false;
      for (const issue of issues) {
        if (RESET_FIELDS.has(issue.field)) {
          const field = issue.field === 'password' ? 'newPassword' : issue.field;
          setResetFieldError(field, { type: 'server', message: issue.message });
          hasFieldIssue = true;
        } else {
          hasUnmappedIssue = true;
        }
      }
      if (!hasFieldIssue || hasUnmappedIssue) setResetError(message);
      toast.error(message);
    }
  };

  const onResendReset = async () => {
    if (seconds > 0 || isResending) return;
    setIsResending(true);
    try {
      await forgotPassword({ email: pendingEmail });
      startCountdown(60);
      toast.success('If an account with that email exists, a reset code has been sent.');
    } catch (error) {
      toast.error(emailMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  const onBackToEmail = () => {
    setStep('email');
    setPendingEmail('');
    setResetError('');
    stopCountdown();
    resetResetForm({ otp: '', newPassword: '' });
    clearResetErrors();
  };

  if (step === 'reset') {
    return (
      <AuthLayout
        footer={
          <>
            Remembered your password?{' '}
            <Link to="/login" className={textLinkClass}>
              Log in
            </Link>
          </>
        }
        title="Reset your password"
        subtitle={`Enter the code sent to ${pendingEmail} and choose a new password.`}
      >
        <form
          onSubmit={handleResetSubmit(onResetPassword)}
          onChange={() => {
            if (resetError) setResetError('');
          }}
          noValidate
          className="mt-6 space-y-4"
        >
          {resetError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-300"
            >
              <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>{resetError}</p>
            </div>
          ) : null}

          <div>
            <label htmlFor="forgot-otp" className={authLabelClass}>
              Reset code
            </label>
            <input
              id="forgot-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              aria-invalid={resetErrors.otp ? 'true' : undefined}
              aria-describedby={resetErrors.otp ? 'forgot-otp-error' : undefined}
              className={`${authFieldClass(Boolean(resetErrors.otp))} mt-1.5 text-center text-lg font-semibold tracking-[0.4em]`}
              {...registerReset('otp')}
            />
            {resetErrors.otp ? (
              <p id="forgot-otp-error" role="alert" className={authErrorClass}>
                {resetErrors.otp.message}
              </p>
            ) : null}
          </div>

          <PasswordInput
            id="forgot-new-password"
            label="New password"
            variant="light"
            autoComplete="new-password"
            placeholder="Create a new password"
            helper="8–72 characters. Use something only you know."
            error={resetErrors.newPassword?.message}
            {...registerReset('newPassword')}
          />

          <button
            type="submit"
            className={authPrimaryButtonClass}
            disabled={isResetting}
            aria-busy={isResetting}
          >
            {isResetting ? (
              <>
                <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
                Resetting…
              </>
            ) : (
              'Reset password'
            )}
          </button>

          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm text-neutral-500">Didn&apos;t get the code?</p>
            <button
              type="button"
              onClick={onResendReset}
              disabled={seconds > 0 || isResending}
              aria-busy={isResending}
              className={`${authLinkClass} inline-flex min-h-11 items-center justify-center gap-2 px-2 text-sm disabled:cursor-not-allowed disabled:text-neutral-950/35 disabled:no-underline`}
            >
              {isResending ? (
                <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
              ) : null}
              {isResending
                ? 'Sending…'
                : seconds > 0
                  ? `Resend code in ${seconds}s`
                  : 'Resend code'}
            </button>
            <button
              type="button"
              onClick={onBackToEmail}
              className={`${authLinkClass} inline-flex min-h-11 items-center gap-1.5 px-2 text-sm`}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Use a different email
            </button>
          </div>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      footer={
        <>
          Remembered your password?{' '}
          <Link to="/login" className={textLinkClass}>
            Log in
          </Link>
        </>
      }
      title="Forgot your password?"
      subtitle="Enter your account email and we’ll send a 6-digit reset code."
    >
      <form
        onSubmit={handleEmailSubmit(onRequestReset)}
        onChange={() => {
          if (emailError) setEmailError('');
        }}
        noValidate
        className="mt-6 space-y-4"
      >
        {emailError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-300"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{emailError}</p>
          </div>
        ) : null}

        <div>
          <label htmlFor="forgot-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="forgot-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-invalid={emailErrors.email ? 'true' : undefined}
            aria-describedby={emailErrors.email ? 'forgot-email-error' : undefined}
            className={`${authFieldClass(Boolean(emailErrors.email))} mt-1.5`}
            {...registerEmail('email')}
          />
          {emailErrors.email ? (
            <p id="forgot-email-error" role="alert" className={authErrorClass}>
              {emailErrors.email.message}
            </p>
          ) : null}
        </div>

        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={isSendingEmail}
          aria-busy={isSendingEmail}
        >
          {isSendingEmail ? (
            <>
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
              Sending code…
            </>
          ) : (
            'Send reset code'
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

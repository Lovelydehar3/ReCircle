import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CircleAlert, LoaderCircle } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthLoader from '../components/auth/AuthLoader';
import PasswordInput from '../components/auth/PasswordInput';
import RoundedSelect from '../components/ui/RoundedSelect';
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
import { registerSchema, verifyRegisterOtpSchema } from '../lib/authSchemas';
import { DEPARTMENTS, YEAR_OPTIONS } from '../lib/constants';

const REGISTER_FIELDS = new Set(['name', 'email', 'password', 'department', 'year']);

export default function Register() {
  const { status, requestRegisterOtp, resendRegisterOtp, verifyRegisterOtp } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState('details');
  const [pendingEmail, setPendingEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isResending, setIsResending] = useState(false);
  const { seconds, start: startCountdown, stop: stopCountdown } = useCountdown();

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', department: '', year: '' },
    mode: 'onTouched',
  });

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    setError: setOtpFieldError,
    clearErrors: clearOtpErrors,
    reset: resetOtpForm,
    formState: { errors: otpErrors, isSubmitting: isVerifyingOtp },
  } = useForm({
    resolver: zodResolver(verifyRegisterOtpSchema),
    defaultValues: { otp: '' },
    mode: 'onTouched',
  });

  const selectedDepartment = useWatch({ control, name: 'department' }) || '';

  if (status === 'loading') {
    return <AuthLoader />;
  }

  if (status === 'authenticated') {
    return <Navigate to="/home" replace />;
  }

  const onSubmit = async (values) => {
    setFormError('');
    clearErrors();
    try {
      const email = values.email.trim().toLowerCase();
      await requestRegisterOtp({
        name: values.name,
        email,
        password: values.password,
        department: values.department,
        year: Number(values.year),
      });
      setPendingEmail(email);
      resetOtpForm({ otp: '' });
      setOtpError('');
      setStep('otp');
      startCountdown(60);
      toast.success('Verification code sent. Check your email.');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      const issues =
        error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasFieldIssue = false;
      let hasUnmappedIssue = false;
      for (const issue of issues) {
        if (REGISTER_FIELDS.has(issue.field)) {
          setError(issue.field, { type: 'server', message: issue.message });
          hasFieldIssue = true;
        } else {
          hasUnmappedIssue = true;
        }
      }
      if (!hasFieldIssue || hasUnmappedIssue) {
        setFormError(message);
      }
      toast.error(message);
    }
  };

  const onVerifyOtp = async (values) => {
    setOtpError('');
    clearOtpErrors();
    try {
      await verifyRegisterOtp({ email: pendingEmail, otp: values.otp.trim() });
      toast.success('Email verified. Welcome to ReCircle!');
      navigate('/home', { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      const issues =
        error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasOtpIssue = false;
      for (const issue of issues) {
        if (issue.field === 'otp') {
          setOtpFieldError('otp', { type: 'server', message: issue.message });
          hasOtpIssue = true;
        }
      }
      if (!hasOtpIssue) setOtpError(message);
      toast.error(message);
    }
  };

  const onResendOtp = async () => {
    if (seconds > 0 || isResending) return;
    setIsResending(true);
    try {
      await resendRegisterOtp({ email: pendingEmail });
      startCountdown(60);
      toast.success('A new verification code has been sent.');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      if (error instanceof ApiError && error.code === 'OTP_RESEND_COOLDOWN') {
        startCountdown(60);
      }
      toast.error(message);
    } finally {
      setIsResending(false);
    }
  };

  const onBackToDetails = () => {
    setStep('details');
    setPendingEmail('');
    setOtpError('');
    stopCountdown();
    resetOtpForm({ otp: '' });
    clearOtpErrors();
  };

  if (step === 'otp') {
    return (
      <AuthLayout
        footer={
          <>
            Already have an account?{' '}
            <Link to="/login" className={textLinkClass}>
              Log in
            </Link>
          </>
        }
        title="Verify your email"
        subtitle={`Enter the 6-digit code sent to ${pendingEmail}.`}
      >
        <form
          onSubmit={handleOtpSubmit(onVerifyOtp)}
          onChange={() => {
            if (otpError) setOtpError('');
          }}
          noValidate
          className="mt-6 space-y-4"
        >
          {otpError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-300"
            >
              <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
              <p>{otpError}</p>
            </div>
          ) : null}

          <div>
            <label htmlFor="register-otp" className={authLabelClass}>
              Verification code
            </label>
            <input
              id="register-otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              aria-invalid={otpErrors.otp ? 'true' : undefined}
              aria-describedby={otpErrors.otp ? 'register-otp-error' : undefined}
              className={`${authFieldClass(Boolean(otpErrors.otp))} mt-1.5 text-center text-lg font-semibold tracking-[0.4em]`}
              {...registerOtp('otp')}
            />
            {otpErrors.otp ? (
              <p id="register-otp-error" role="alert" className={authErrorClass}>
                {otpErrors.otp.message}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className={authPrimaryButtonClass}
            disabled={isVerifyingOtp}
            aria-busy={isVerifyingOtp}
          >
            {isVerifyingOtp ? (
              <>
                <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
                Verifying…
              </>
            ) : (
              'Verify and create account'
            )}
          </button>

          <div className="flex flex-col items-center gap-1 text-center">
            <p className="text-sm text-neutral-500">Didn&apos;t get the code?</p>
            <button
              type="button"
              onClick={onResendOtp}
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
              onClick={onBackToDetails}
              className={`${authLinkClass} inline-flex min-h-11 items-center gap-1.5 px-2 text-sm`}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to details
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
          Already have an account?{' '}
          <Link to="/login" className={textLinkClass}>
            Log in
          </Link>
        </>
      }
      title="Create your account"
      subtitle="Join the campus exchange for electronics. It takes under a minute."
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (formError) setFormError('');
        }}
        noValidate
        className="mt-6 space-y-4"
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-300"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <div>
          <label htmlFor="register-name" className={authLabelClass}>
            Full name
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="Lovepreet Singh"
            aria-invalid={errors.name ? 'true' : undefined}
            aria-describedby={errors.name ? 'register-name-error' : undefined}
            className={`${authFieldClass(Boolean(errors.name))} mt-1.5`}
            {...register('name')}
          />
          {errors.name ? (
            <p id="register-name-error" role="alert" className={authErrorClass}>
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'register-email-error' : undefined}
            className={`${authFieldClass(Boolean(errors.email))} mt-1.5`}
            {...register('email')}
          />
          {errors.email ? (
            <p id="register-email-error" role="alert" className={authErrorClass}>
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="register-password"
          label="Password"
          variant="light"
          autoComplete="new-password"
          placeholder="Create a password"
          helper="8–72 characters. Use something only you know."
          error={errors.password?.message}
          {...register('password')}
        />

        <div>
          <label htmlFor="register-department" className={authLabelClass}>
            Department
          </label>
          <div className="mt-1.5">
            <RoundedSelect
              id="register-department"
              value={selectedDepartment}
              onChange={(nextValue) =>
                setValue('department', nextValue, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true,
                })
              }
              placeholder="Select your department"
              ariaLabel="Department"
              ariaInvalid={errors.department ? 'true' : undefined}
              ariaDescribedBy={errors.department ? 'register-department-error' : undefined}
              hasError={Boolean(errors.department)}
              options={DEPARTMENTS.map((department) => ({ value: department, label: department }))}
              triggerClassName="h-12 text-base"
            />
          </div>
          {errors.department ? (
            <p id="register-department-error" role="alert" className={authErrorClass}>
              {errors.department.message}
            </p>
          ) : null}
        </div>

        <fieldset aria-describedby={errors.year ? 'register-year-error' : undefined}>
          <legend className={authLabelClass}>Year</legend>
          <div className="mt-1.5 grid grid-cols-4 gap-2">
            {YEAR_OPTIONS.map((option) => (
              <label key={option.value} className="relative block cursor-pointer">
                <input
                  type="radio"
                  value={option.value}
                  aria-invalid={errors.year ? 'true' : undefined}
                  className="peer sr-only"
                  {...register('year')}
                />
                <span className="flex h-11 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-sm font-semibold text-neutral-600 transition-all duration-200 hover:border-neutral-300 hover:text-neutral-950 peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-accent-600 peer-checked:to-alt-500 peer-checked:text-white peer-checked:shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
          {errors.year ? (
            <p id="register-year-error" role="alert" className={authErrorClass}>
              {errors.year.message}
            </p>
          ) : null}
        </fieldset>

        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
              Sending code…
            </>
          ) : (
            'Send verification code'
          )}
        </button>
      </form>

    </AuthLayout>
  );
}

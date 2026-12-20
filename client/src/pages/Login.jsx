import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, LoaderCircle } from 'lucide-react';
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
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { loginSchema } from '../lib/authSchemas';
import { getSafeRedirectPath } from '../lib/redirect';

const LOGIN_FIELDS = new Set(['email', 'password']);

export default function Login() {
  const { status, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState('');
  const redirectTo = getSafeRedirectPath(location.state?.from);

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
    mode: 'onTouched',
  });

  if (status === 'loading') {
    return <AuthLoader />;
  }

  if (status === 'authenticated') {
    return <Navigate to={redirectTo} replace />;
  }

  const onSubmit = async (values) => {
    setFormError('');
    clearErrors();
    try {
      await login({ email: values.email, password: values.password });
      toast.success('Welcome back!');
      navigate(redirectTo, { replace: true });
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      const issues =
        error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasFieldIssue = false;
      let hasUnmappedIssue = false;
      for (const issue of issues) {
        if (LOGIN_FIELDS.has(issue.field)) {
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

  return (
    <AuthLayout
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className={textLinkClass}>
            Sign up
          </Link>
        </>
      }
      title="Welcome back"
      subtitle="Log in to buy, sell, donate and request electronics on campus."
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
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <div>
          <label htmlFor="login-email" className={authLabelClass}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            aria-invalid={errors.email ? 'true' : undefined}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
            className={`${authFieldClass(Boolean(errors.email))} mt-1.5`}
            {...register('email')}
          />
          {errors.email ? (
            <p id="login-email-error" role="alert" className={authErrorClass}>
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="login-password"
          label="Password"
          variant="light"
          autoComplete="current-password"
          placeholder="Enter your password"
          error={errors.password?.message}
          {...register('password')}
        />

        <button
          type="submit"
          className={authPrimaryButtonClass}
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
              Logging in…
            </>
          ) : (
            'Log in'
          )}
        </button>

        <div className="text-center">
          <button
            type="button"
            className={`${authLinkClass} inline-flex min-h-11 items-center px-2 text-sm`}
            onClick={() =>
              toast.error('Password reset is not available yet. Ask an admin for help.')
            }
          >
            Forgot password?
          </button>
        </div>
      </form>

    </AuthLayout>
  );
}

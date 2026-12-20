import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert, LoaderCircle } from 'lucide-react';
import AuthLayout from '../components/auth/AuthLayout';
import AuthLoader from '../components/auth/AuthLoader';
import PasswordInput from '../components/auth/PasswordInput';
import RoundedSelect from '../components/ui/RoundedSelect';
import {
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authPrimaryButtonClass,
  textLinkClass,
} from '../components/auth/formStyles';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { registerSchema } from '../lib/authSchemas';
import { DEPARTMENTS, YEAR_OPTIONS } from '../lib/constants';

const REGISTER_FIELDS = new Set(['name', 'email', 'password', 'department', 'year']);

export default function Register() {
  const { status, register: registerAccount } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [formError, setFormError] = useState('');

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
      await registerAccount({
        name: values.name,
        email: values.email,
        password: values.password,
        department: values.department,
        year: Number(values.year),
      });
      toast.success('Account created. Welcome to ReCircle!');
      navigate('/home', { replace: true });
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
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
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
            placeholder="Asha Verma"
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
                <span className="flex h-11 items-center justify-center rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-neutral-900 transition-colors duration-150 hover:border-neutral-400 peer-checked:border-[#8430f5] peer-checked:bg-[#8430f5] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#8430f5] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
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
              Creating account…
            </>
          ) : (
            'Create account'
          )}
        </button>
      </form>

    </AuthLayout>
  );
}

import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import {
  authErrorClass,
  authFieldClass,
  authLabelClass,
  errorClass,
  fieldClass,
  labelClass,
} from './formStyles';

export default function PasswordInput({
  id,
  label = 'Password',
  error,
  helper,
  action,
  variant = 'default',
  ref,
  name,
  onChange,
  onBlur,
  autoComplete = 'current-password',
  placeholder = 'Enter your password',
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const inputId = id || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;
  const describedBy = error ? errorId : helper ? helperId : undefined;
  const isLight = variant === 'light';
  const resolvedLabelClass = isLight ? authLabelClass : labelClass;
  const resolvedFieldClass = isLight ? authFieldClass : fieldClass;
  const resolvedErrorClass = isLight ? authErrorClass : errorClass;

  return (
    <div>
      <div
        className={`flex items-center justify-between gap-3 ${
          action ? 'min-h-11' : ''
        }`}
      >
        <label htmlFor={inputId} className={resolvedLabelClass}>
          {label}
        </label>
        {action}
      </div>
      <div className="relative mt-1.5">
        <input
          id={inputId}
          ref={ref}
          name={name}
          onChange={onChange}
          onBlur={onBlur}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${resolvedFieldClass(Boolean(error))} pr-12`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={visible ? 'Hide password' : 'Show password'}
          className={`absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 ${
            isLight
              ? 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-[#8430f5]'
              : 'text-ink-dim hover:bg-accent-600/10 hover:text-ink focus-visible:ring-accent-400'
          }`}
        >
          {visible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className={resolvedErrorClass}>
          {error}
        </p>
      ) : helper ? (
        <p
          id={helperId}
          className={`mt-1.5 text-xs leading-relaxed ${
            isLight ? 'text-neutral-600' : 'text-ink-dim'
          }`}
        >
          {helper}
        </p>
      ) : null}
    </div>
  );
}

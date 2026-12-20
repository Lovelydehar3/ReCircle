import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { errorClass, fieldClass, labelClass } from './formStyles';

export default function PasswordInput({
  id,
  label = 'Password',
  error,
  helper,
  action,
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

  return (
    <div>
      <div
        className={`flex items-center justify-between gap-3 ${
          action ? 'min-h-11' : ''
        }`}
      >
        <label htmlFor={inputId} className={labelClass}>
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
          className={`${fieldClass(Boolean(error))} pr-12`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          title={visible ? 'Hide password' : 'Show password'}
          className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl text-ink-dim transition-colors duration-150 hover:bg-accent-600/10 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
        >
          {visible ? (
            <EyeOff size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      </div>
      {error ? (
        <p id={errorId} role="alert" className={errorClass}>
          {error}
        </p>
      ) : helper ? (
        <p id={helperId} className="mt-1.5 text-xs leading-relaxed text-ink-dim">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

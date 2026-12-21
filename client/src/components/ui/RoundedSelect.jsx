import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export default function RoundedSelect({
  id,
  name,
  value = '',
  onChange,
  options = [],
  placeholder = 'Select an option',
  ariaLabel,
  ariaInvalid,
  ariaDescribedBy,
  hasError = false,
  className = '',
  triggerClassName = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const generatedId = useId();
  const controlId = id || generatedId;
  const listboxId = `${controlId}-listbox`;

  const selected = options.find((option) => option.value === value);
  const displayLabel = selected ? selected.label : placeholder;
  const isPlaceholder = !selected || (selected.value === '' && placeholder === selected.label);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextValue) => {
    onChange?.(nextValue);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const stateClass = hasError
    ? 'border-red-400/70 focus-visible:border-red-400'
    : open
      ? 'border-accent-500/80 bg-neutral-100 ring-2 ring-accent-600/25'
      : 'border-neutral-200 bg-neutral-50 hover:border-neutral-300 focus-visible:border-accent-500/80';

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {name ? <input type="hidden" name={name} value={value} /> : null}
      <button
        ref={triggerRef}
        id={controlId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-xl border px-4 text-left text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400/40 ${stateClass} ${
          isPlaceholder && !selected ? 'text-neutral-400' : 'text-neutral-950'
        } ${triggerClassName}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-200 ${
            open ? 'rotate-180 text-accent-600' : 'text-neutral-500'
          }`}
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || placeholder}
          className="scrollbar-purple absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        >
          {options.map((option) => {
            const active = option.value === value;
            return (
              <li key={option.value === '' ? '__empty__' : option.value} role="none">
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSelect(option.value)}
                  className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-400 ${
                    active
                      ? 'bg-accent-600/15 text-accent-800'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {active ? (
                    <Check size={15} aria-hidden="true" className="shrink-0 text-accent-600" />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

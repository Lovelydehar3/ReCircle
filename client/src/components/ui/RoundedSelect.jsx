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
        className={`flex h-11 w-full items-center justify-between gap-2 rounded-full border bg-white px-4 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5]/35 ${
          hasError
            ? 'border-red-500 focus-visible:border-red-500'
            : open
              ? 'border-[#8430f5] ring-2 ring-[#8430f5]/30'
              : 'border-neutral-300 hover:border-neutral-400 focus-visible:border-[#8430f5]'
        } ${isPlaceholder && !selected ? 'text-neutral-400' : 'text-neutral-950'} ${triggerClassName}`}
      >
        <span className="truncate">{displayLabel}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 text-neutral-500 transition-transform duration-150 ${
            open ? 'rotate-180 text-[#7c3aed]' : ''
          }`}
        />
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || placeholder}
          className="scrollbar-purple absolute left-0 right-0 top-full z-40 mt-2 max-h-64 overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-2xl shadow-black/40"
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
                  className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2 text-left text-sm font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8430f5] ${
                    active
                      ? 'bg-[#8430f5]/12 text-[#5b21b6]'
                      : 'text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {active ? (
                    <Check size={15} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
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

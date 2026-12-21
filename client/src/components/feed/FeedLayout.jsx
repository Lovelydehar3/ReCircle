import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, Search, X } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';

export function PageContainer({ children, className = '', ...rest }) {
  return (
    <section className={`mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 ${className}`} {...rest}>
      {children}
    </section>
  );
}

export function PageHeader({ title, subtitle, createTo, id, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 ${className}`}>
      <SectionHeading as="h1" id={id} title={title} subtitle={subtitle} />
      {createTo ? (
        <Link
          to={createTo}
          className="btn-primary hidden h-11 w-auto shrink-0 items-center gap-1.5 rounded-xl px-5 text-xs md:inline-flex"
        >
          <Plus size={16} aria-hidden="true" />
          New post
        </Link>
      ) : null}
    </div>
  );
}

export function SearchBar({
  id,
  label,
  value,
  onChange,
  onSubmit,
  placeholder = 'Search',
  className = '',
}) {
  const generatedId = useId();
  const inputId = id || generatedId;

  const content = (
    <div className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        {label || placeholder}
      </label>
      <Search
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="block h-11 w-full rounded-full border border-neutral-300 bg-white pl-11 pr-11 text-sm text-neutral-950 placeholder:text-neutral-500 [color-scheme:light] transition-all duration-200 [&::-webkit-search-cancel-button]:appearance-none hover:border-neutral-400 focus:border-accent-600 focus:bg-white focus:outline-none focus:shadow-[0_0_0_3px_rgb(var(--accent-600-rgb)/0.2)]"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
        >
          <X size={14} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );

  if (onSubmit) {
    return (
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(value);
        }}
        className={`w-full ${className}`}
      >
        {content}
      </form>
    );
  }

  return <div className={`w-full ${className}`}>{content}</div>;
}

const PILL_BASE =
  'inline-flex h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-3 text-[10px] font-bold uppercase tracking-[0.08em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 sm:h-9 sm:px-4 sm:text-[11px] sm:tracking-[0.12em]';
const PILL_INACTIVE =
  'border-white/10 bg-white/[0.04] text-white/65 hover:border-white/25 hover:bg-white/[0.06] hover:text-white';
const PILL_ACTIVE =
  'border-transparent bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)]';

export function FilterPills({ options, value, onChange, ariaLabel = 'Filter options', className = '' }) {
  return (
    <div
      className={`flex gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-2 ${className}`}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const optionValue = option.value;
        const active = optionValue === '' ? !value : value === optionValue;
        return (
          <button
            key={optionValue || 'all'}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(optionValue)}
            className={`${PILL_BASE} ${active ? PILL_ACTIVE : PILL_INACTIVE}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function CategorySelect({
  value = '',
  onChange,
  options = [],
  placeholder = 'All categories',
  ariaLabel = 'Category',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const generatedId = useId();
  const listboxId = `${generatedId}-listbox`;

  const selected = options.find((option) => option.value === value);
  const displayLabel = selected ? selected.label : placeholder;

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
    <div ref={rootRef} className={`relative w-full sm:w-56 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-10 w-full appearance-none items-center justify-between gap-2 rounded-full border px-4 text-left text-[13px] font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400/50 ${
          open
            ? 'border-accent-600/70 bg-accent-600/10 text-white shadow-[0_0_0_3px_rgb(var(--accent-600-rgb)/0.15)]'
            : 'border-white/10 bg-white/[0.04] hover:border-white/25 focus-visible:border-accent-600/70'
        } ${selected ? 'text-white' : 'text-white/55'}`}
      >
        <span className="truncate">{displayLabel}</span>
        <span
          aria-hidden="true"
          className={`text-[10px] text-white/50 transition-transform duration-200 ${open ? 'rotate-180 text-accent-400' : ''}`}
        >
          ▾
        </span>
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="scrollbar-purple absolute left-0 right-0 top-full z-40 mt-2 max-h-60 w-full overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl"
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
                  className={`flex min-h-9 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-400 ${
                    active
                      ? 'bg-accent-600/15 text-accent-300'
                      : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {active ? (
                    <Check size={14} aria-hidden="true" className="shrink-0 text-accent-400" />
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

export function CardGrid({ children, className = '' }) {
  return (
    <ul
      className={`grid w-full grid-cols-1 items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {children}
    </ul>
  );
}

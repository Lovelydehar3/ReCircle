import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Plus, Search, X } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';

export function PageContainer({ children, className = '' }) {
  return (
    <section className={`mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 ${className}`}>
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
          className="hidden h-9 shrink-0 items-center gap-1.5 rounded-full bg-accent-600 px-3.5 text-xs font-semibold text-white transition-colors duration-150 hover:bg-accent-700 md:inline-flex"
        >
          <Plus size={15} aria-hidden="true" />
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
        size={15}
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="block h-10 w-full rounded-full border border-neutral-300 bg-white pl-10 pr-10 text-sm text-neutral-950 [color-scheme:light] focus:outline-none focus-visible:border-[#8430f5] focus-visible:ring-2 focus-visible:ring-[#8430f5]/30"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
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
  'inline-flex h-[30px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';
const PILL_INACTIVE = 'border-line bg-surface text-ink-dim hover:border-white/25 hover:text-ink';
const PILL_ACTIVE = 'border-transparent bg-accent-600 text-white';

export function FilterPills({ options, value, onChange, ariaLabel = 'Filter options', className = '' }) {
  return (
    <div
      className={`flex gap-2 overflow-x-auto pb-0.5 scrollbar-slim ${className}`}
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
    <div ref={rootRef} className={`relative w-full sm:w-52 ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-label={ariaLabel}
        onClick={() => setOpen((current) => !current)}
        className={`flex h-9 w-full appearance-none items-center rounded-full border bg-white px-3.5 text-left text-[13px] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5]/35 ${
          open
            ? 'border-[#8430f5] ring-2 ring-[#8430f5]/30'
            : 'border-neutral-300 hover:border-neutral-400 focus-visible:border-[#8430f5]'
        } ${selected ? 'text-neutral-950' : 'text-neutral-500'}`}
      >
        <span className="truncate">{displayLabel}</span>
      </button>

      {open ? (
        <ul
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="scrollbar-purple absolute left-0 right-0 top-full z-40 mt-1.5 max-h-56 w-full overflow-y-auto rounded-2xl border border-neutral-200 bg-white p-1 shadow-2xl shadow-black/40"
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
                  className={`flex min-h-8 w-full items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-[13px] font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8430f5] ${
                    active
                      ? 'bg-[#8430f5]/12 text-[#5b21b6]'
                      : 'text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <span className="truncate">{option.label}</span>
                  {active ? (
                    <Check size={14} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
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
      className={`grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${className}`}
    >
      {children}
    </ul>
  );
}

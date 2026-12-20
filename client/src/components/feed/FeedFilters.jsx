import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, POST_TYPES } from '../../lib/constants';
import { Check, ChevronDown, Filter, Gift, Search, X } from 'lucide-react';

const CHIP_BASE =
  'inline-flex h-11 min-w-0 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';
const CHIP_INACTIVE = 'border-line bg-surface text-ink-dim hover:border-white/25 hover:text-ink';
const CHIP_ACTIVE = 'border-transparent bg-accent-600 text-white';

const INPUT_BASE =
  'block h-11 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-10 text-sm text-neutral-950 placeholder:text-neutral-400 transition-colors duration-150 [color-scheme:light] hover:border-neutral-400 focus:outline-none focus-visible:border-[#8430f5] focus-visible:ring-2 focus-visible:ring-[#8430f5]/35';

export default function FeedFilters({
  type,
  category,
  freeOnly,
  search,
  onSearchChange,
  onSearchSubmit,
  onTypeChange,
  onCategoryChange,
  onToggleFree,
  onClearFilters,
  hasActiveFilters,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const triggerRef = useRef(null);

  const typeChips = [{ value: '', label: 'All' }, ...POST_TYPES];
  const categoryOptions = [{ value: '', label: 'All categories' }, ...CATEGORIES];
  const activeCategory = categoryOptions.find((option) => option.value === (category || ''));
  const hasCategory = Boolean(category);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handlePointerDown = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <div className="mt-6 space-y-4" aria-label="Post filters">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          onSearchSubmit(search);
        }}
        className="flex items-center gap-2"
      >
        <label htmlFor="feed-search" className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
          Search
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"
          />
          <input
            id="feed-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search title, brand or model"
            className={INPUT_BASE}
          />
          {search ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onSearchChange('')}
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 transition-colors duration-150 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Post type">
          {typeChips.map((chip) => {
            const active = chip.value === '' ? !type : chip.value === type;
            return (
              <button
                key={chip.value || 'all'}
                type="button"
                aria-pressed={active}
                onClick={() => onTypeChange(chip.value)}
                className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        <div ref={dropdownRef} className="relative">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-label={`Filter by category: ${activeCategory?.label || 'All categories'}`}
            onClick={() => setMenuOpen((open) => !open)}
            className={`${CHIP_BASE} ${hasCategory ? CHIP_ACTIVE : CHIP_INACTIVE}`}
          >
            <Filter size={14} aria-hidden="true" />
            <span>{hasCategory ? activeCategory?.label : 'All categories'}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`transition-transform duration-150 ${menuOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {menuOpen ? (
            <ul
              role="listbox"
              aria-label="Category"
              className="absolute left-0 top-full z-30 mt-2 w-52 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface-2 p-1.5 shadow-2xl shadow-black/60"
            >
              {categoryOptions.map((option) => {
                const selected = option.value === (category || '');
                return (
                  <li key={option.value || 'all-categories'} role="none">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onCategoryChange(option.value);
                        setMenuOpen(false);
                        triggerRef.current?.focus();
                      }}
                      className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-400 ${
                        selected
                          ? 'bg-accent-600/20 text-accent-300'
                          : 'text-ink hover:bg-white/10'
                      }`}
                    >
                      <span>{option.label}</span>
                      {selected ? <Check size={15} aria-hidden="true" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        <button
          type="button"
          aria-pressed={freeOnly}
          onClick={onToggleFree}
          className={`${CHIP_BASE} ${freeOnly ? CHIP_ACTIVE : CHIP_INACTIVE}`}
        >
          <Gift size={15} aria-hidden="true" />
          Free only
        </button>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface-2 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}

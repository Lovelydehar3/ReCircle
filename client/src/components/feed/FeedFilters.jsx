import { CATEGORIES, POST_TYPES } from '../../lib/constants';
import { Gift, Search, X } from 'lucide-react';

const CHIP_BASE =
  'inline-flex h-11 min-w-0 shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';
const CHIP_INACTIVE = 'border-line bg-surface text-ink-dim hover:border-white/25 hover:text-ink';
const CHIP_ACTIVE = 'border-transparent bg-accent-600 text-white';

const INPUT_BASE =
  'block h-11 w-full rounded-2xl border border-line bg-surface pl-10 pr-10 text-sm text-ink placeholder:text-ink-dim focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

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
  const typeChips = [{ value: '', label: 'All' }, ...POST_TYPES];
  const categoryChips = [{ value: '', label: 'All categories' }, ...CATEGORIES];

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
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-dim"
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
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-dim transition-colors duration-150 hover:bg-surface-2 hover:text-ink"
            >
              <X size={14} aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </form>

      <div className="scrollbar-slim flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Post type">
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

      <div className="scrollbar-slim flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Category">
        {categoryChips.map((chip) => {
          const active = chip.value === '' ? !category : chip.value === category;
          return (
            <button
              key={chip.value || 'all-categories'}
              type="button"
              aria-pressed={active}
              onClick={() => onCategoryChange(chip.value)}
              className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}
            >
              {chip.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          aria-pressed={freeOnly}
          onClick={onToggleFree}
          className={`${CHIP_BASE} ${freeOnly ? CHIP_ACTIVE : CHIP_INACTIVE}`}
        >
          <Gift size={16} aria-hidden="true" />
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

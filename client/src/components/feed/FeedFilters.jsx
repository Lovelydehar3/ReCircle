import { CATEGORIES, LOST_FOUND_CATEGORIES } from '../../lib/constants';
import { Search, X } from 'lucide-react';

const CHIP_BASE = 'inline-flex h-11 min-w-0 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';
const CHIP_INACTIVE = 'border-line bg-surface text-ink-dim hover:border-white/25 hover:text-ink';
const CHIP_ACTIVE = 'border-transparent bg-accent-600 text-white';

export default function FeedFilters({
  type,
  category,
  skill,
  mode,
  search,
  onSearchChange,
  onSearchSubmit,
  onTypeChange,
  onCategoryChange,
  onSkillChange,
  onModeChange,
  onClearFilters,
  hasActiveFilters,
}) {
  const levelOne = [
    ['', 'ALL'],
    ['SELL', 'SELL'],
    ['REQUEST', 'REQUEST'],
    ['LOST', 'LOST'],
    ['FOUND', 'FOUND'],
    ['TEAMS', 'TEAMS'],
    ['FREE_ONLY', 'FREE ONLY'],
  ];

  const deviceType = type === 'SELL' || type === 'REQUEST' || type === 'FREE_ONLY';
  const lostType = type === 'LOST' || type === 'FOUND';
  const teamType = type === 'TEAMS';

  return (
    <div className="mt-6 space-y-4" aria-label="Unified feed filters">
      <form
        role="search"
        onSubmit={(event) => { event.preventDefault(); onSearchSubmit(search); }}
        className="flex items-center gap-2"
      >
        <label htmlFor="feed-search" className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">Search</label>
        <div className="relative min-w-0 flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input id="feed-search" type="search" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search everything" className="block h-11 w-full rounded-2xl border border-neutral-300 bg-white pl-10 pr-10 text-sm text-neutral-950 [color-scheme:light]" />
          {search ? <button type="button" aria-label="Clear search" onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500"><X size={14} /></button> : null}
        </div>
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-slim" role="group" aria-label="Content type">
        {levelOne.map(([value, label]) => {
          const active = value === '' ? !type : type === value;
          return <button key={value || 'all'} type="button" aria-pressed={active} onClick={() => onTypeChange(value)} className={`${CHIP_BASE} ${active ? CHIP_ACTIVE : CHIP_INACTIVE}`}>{label}</button>;
        })}
      </div>

      {deviceType ? (
        <select aria-label="Device and study category" value={category} onChange={(event) => onCategoryChange(event.target.value)} className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]">
          <option value="">All categories</option>
          {CATEGORIES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : null}

      {lostType ? (
        <select aria-label="Lost and Found category" value={category} onChange={(event) => onCategoryChange(event.target.value)} className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]">
          <option value="">All categories</option>
          {LOST_FOUND_CATEGORIES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      ) : null}

      {teamType ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <input aria-label="Team skill filter" value={skill || ''} onChange={(event) => onSkillChange(event.target.value)} placeholder="Filter by skill" className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]" />
          <select aria-label="Team mode" value={mode || ''} onChange={(event) => onModeChange(event.target.value)} className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]">
            <option value="">Any mode</option>
            <option value="ONLINE">Online</option>
            <option value="OFFLINE">Offline</option>
            <option value="HYBRID">Hybrid</option>
          </select>
        </div>
      ) : null}

      {hasActiveFilters ? <button type="button" onClick={onClearFilters} className="h-11 rounded-full border border-line bg-surface-2 px-5 text-xs font-semibold uppercase tracking-[0.14em] text-ink">Clear filters</button> : null}
    </div>
  );
}

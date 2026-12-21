import { CATEGORIES, STUDY_CATEGORY_VALUES } from '../../lib/constants';
import { CategorySelect, FilterPills, SearchBar } from './FeedLayout';

const TYPE_OPTIONS = [
  { value: '', label: 'ALL' },
  { value: 'SELL', label: 'SELL' },
  { value: 'REQUEST', label: 'REQUEST' },
  { value: 'FREE_ONLY', label: 'FREE ONLY' },
];

const ELECTRONICS_CATEGORIES = CATEGORIES.filter(
  (option) => !STUDY_CATEGORY_VALUES.includes(option.value),
);

export default function FeedFilters({
  type,
  category,
  search,
  onSearchChange,
  onSearchSubmit,
  onTypeChange,
  onCategoryChange,
  onClearFilters,
  hasActiveFilters,
}) {
  const deviceType = type === 'SELL' || type === 'REQUEST' || type === 'FREE_ONLY';

  return (
    <div className="mt-5 space-y-3" aria-label="Unified feed filters">
      <SearchBar
        id="feed-search"
        label="Search posts"
        value={search}
        onChange={onSearchChange}
        onSubmit={onSearchSubmit}
        placeholder="Search everything"
      />

      <FilterPills
        ariaLabel="Content type"
        options={TYPE_OPTIONS}
        value={type}
        onChange={onTypeChange}
      />

      {deviceType ? (
        <CategorySelect
          ariaLabel="Device category"
          value={category}
          onChange={onCategoryChange}
          placeholder="All categories"
          options={[{ value: '', label: 'All categories' }, ...ELECTRONICS_CATEGORIES]}
        />
      ) : null}

      {hasActiveFilters ? (
        <button
          type="button"
          onClick={onClearFilters}
          className="h-9 rounded-full border border-white/10 bg-white/[0.04] px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-white/70 transition-colors duration-200 hover:border-accent-600/50 hover:bg-accent-600/10 hover:text-white"
        >
          Clear filters
        </button>
      ) : null}
    </div>
  );
}

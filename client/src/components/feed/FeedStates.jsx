import { Link } from 'react-router-dom';
import { CloudOff, Inbox, LoaderCircle, Plus, RefreshCw } from 'lucide-react';

const BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 disabled:cursor-not-allowed disabled:opacity-60';

export function EmptyState() {
  return (
    <div className="rounded-3xl bg-white px-6 py-12 text-center text-neutral-950 shadow-2xl shadow-black/40">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8430f5]/10 text-[#7c3aed]">
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-950">No posts yet</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        Nothing is listed on campus right now. List a device or ask for what you need.
      </p>
      <Link to="/create" className={`${BUTTON} mt-6 bg-[#8430f5] text-white hover:bg-[#7323dc]`}>
        <Plus size={18} aria-hidden="true" />
        Create the first post
      </Link>
    </div>
  );
}

export function ErrorState({ message, onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-red-200 bg-white px-6 py-12 text-center text-neutral-950 shadow-2xl shadow-black/40"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-950">Couldn&apos;t load the feed</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON} mt-6 bg-[#8430f5] text-white hover:bg-[#7323dc]`}
      >
        <RefreshCw size={18} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function PaginationError({ onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-white px-5 py-5 text-center text-neutral-950 shadow-lg shadow-black/30 sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-sm text-neutral-700">Couldn&apos;t load more posts.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON} border border-neutral-300 bg-neutral-100 text-neutral-900 hover:bg-neutral-200`}
      >
        <RefreshCw size={16} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function WakingNotice() {
  return (
    <p
      role="status"
      className="mb-4 flex items-center gap-3 rounded-2xl border border-accent-500/30 bg-accent-600/10 px-4 py-3 text-sm text-accent-300"
    >
      <LoaderCircle size={18} aria-hidden="true" className="shrink-0 animate-spin" />
      The server is waking up. This can take up to a minute on the first visit.
    </p>
  );
}

export function EndOfFeed() {
  return <p className="py-6 text-center text-sm text-ink-dim">You&apos;re all caught up.</p>;
}

export function FilteredEmptyState({ onClearFilters }) {
  return (
    <div className="rounded-3xl bg-white px-6 py-12 text-center text-neutral-950 shadow-2xl shadow-black/40">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8430f5]/10 text-[#7c3aed]">
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-950">No posts match your filters</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        Try a different search or clear a filter to see all posts.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className={`${BUTTON} mt-6 bg-[#8430f5] text-white hover:bg-[#7323dc]`}
      >
        <Plus size={18} aria-hidden="true" />
        Clear filters
      </button>
    </div>
  );
}

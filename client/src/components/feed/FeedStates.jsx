import { Link } from 'react-router-dom';
import { CloudOff, Inbox, LoaderCircle, Plus, RefreshCw } from 'lucide-react';

const BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 disabled:cursor-not-allowed disabled:opacity-60';

export function EmptyState() {
  return (
    <div className="rounded-[2rem] border border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-600/15 text-accent-400">
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">No posts yet</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        Nothing is listed on campus right now. List a device or ask for what you need.
      </p>
      <Link to="/create" className={`${BUTTON} mt-6 bg-accent-600 text-white hover:bg-accent-700`}>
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
      className="rounded-[2rem] border border-danger/30 bg-surface px-6 py-12 text-center"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">Couldn&apos;t load the feed</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON} mt-6 bg-accent-600 text-white hover:bg-accent-700`}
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
      className="flex flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-surface px-5 py-5 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-sm text-ink-dim">Couldn&apos;t load more posts.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON} border border-line bg-surface-2 text-ink hover:bg-white/10`}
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
    <div className="rounded-[2rem] border border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-600/15 text-accent-400">
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">No posts match your filters</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        Try a different search or clear a filter to see all posts.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className={`${BUTTON} mt-6 bg-accent-600 text-white hover:bg-accent-700`}
      >
        <Plus size={18} aria-hidden="true" />
        Clear filters
      </button>
    </div>
  );
}

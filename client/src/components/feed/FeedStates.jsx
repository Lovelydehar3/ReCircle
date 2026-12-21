import { Link } from 'react-router-dom';
import { CloudOff, Inbox, LoaderCircle, Plus, RefreshCw } from 'lucide-react';

const CARD =
  'rounded-[32px] border border-neutral-200 bg-white px-6 py-12 text-center text-red-300 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl';

const BUTTON_BASE =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 disabled:cursor-not-allowed disabled:opacity-60';

const BUTTON_PRIMARY =
  'bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_8px_28px_rgb(var(--accent-600-rgb)/0.3)] hover:brightness-110 hover:shadow-[0_12px_36px_rgb(var(--accent-600-rgb)/0.5)] active:scale-95';

const ICON_BOX =
  'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-600/35 bg-accent-600/15 text-accent-800 shadow-[0_0_30px_rgb(var(--accent-600-rgb)/0.28)]';

export function EmptyState() {
  return (
    <div className={CARD}>
      <span className={ICON_BOX}>
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">No posts yet</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        Nothing is listed on campus right now. List a device or ask for what you need.
      </p>
      <Link to="/create" className={`${BUTTON_BASE} ${BUTTON_PRIMARY} mt-6`}>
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
      className="rounded-[32px] border border-red-500/25 bg-white px-6 py-12 text-center text-red-300 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">
        Couldn&apos;t load the feed
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} ${BUTTON_PRIMARY} mt-6`}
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
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-5 py-4 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-sm font-medium text-neutral-700">Couldn&apos;t load more posts.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} h-10 border border-neutral-300 bg-neutral-100 px-5 text-xs text-neutral-950 hover:border-accent-600/50 hover:bg-accent-600/15`}
      >
        <RefreshCw size={15} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function WakingNotice() {
  return (
    <p
      role="status"
      className="mb-4 flex items-center gap-3 rounded-2xl border border-accent-600/30 bg-accent-600/10 px-4 py-3 text-sm text-accent-800 shadow-[0_0_30px_rgb(var(--accent-600-rgb)/0.12)]"
    >
      <LoaderCircle size={18} aria-hidden="true" className="shrink-0 animate-spin" />
      The server is waking up. This can take up to a minute on the first visit.
    </p>
  );
}

export function EndOfFeed() {
  return (
    <p className="flex items-center justify-center gap-3 py-8 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-500">
      <span
        aria-hidden="true"
        className="h-px w-10 bg-gradient-to-r from-transparent to-white/20"
      />
      You&apos;re all caught up.
      <span
        aria-hidden="true"
        className="h-px w-10 bg-gradient-to-l from-transparent to-white/20"
      />
    </p>
  );
}

export function FilteredEmptyState({ onClearFilters }) {
  return (
    <div className={CARD}>
      <span className={ICON_BOX}>
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">
        No posts match your filters
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        Try a different search or clear a filter to see all posts.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className={`${BUTTON_BASE} mt-6 border border-neutral-300 bg-neutral-100 text-neutral-950 hover:border-accent-600/50 hover:bg-accent-600/15`}
      >
        <Plus size={18} aria-hidden="true" />
        Clear filters
      </button>
    </div>
  );
}

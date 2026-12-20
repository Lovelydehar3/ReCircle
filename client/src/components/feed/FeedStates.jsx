import { Link } from 'react-router-dom';
import { CloudOff, Inbox, LoaderCircle, Plus, RefreshCw } from 'lucide-react';

const CARD =
  'rounded-[32px] border border-white/[0.08] bg-[#111115]/90 bg-[radial-gradient(480px_200px_at_50%_0%,rgba(124,58,237,0.16),transparent_70%)] px-6 py-12 text-center text-white shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl';

const BUTTON_BASE =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-sm font-bold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] disabled:cursor-not-allowed disabled:opacity-60';

const BUTTON_PRIMARY =
  'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_8px_28px_rgba(124,58,237,0.3)] hover:brightness-110 hover:shadow-[0_12px_36px_rgba(124,58,237,0.5)] active:scale-95';

const ICON_BOX =
  'mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#7c3aed]/35 bg-[#7c3aed]/15 text-[#a855f7] shadow-[0_0_30px_rgba(124,58,237,0.28)]';

export function EmptyState() {
  return (
    <div className={CARD}>
      <span className={ICON_BOX}>
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-white">No posts yet</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/65">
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
      className="rounded-[32px] border border-red-500/25 bg-[#111115]/90 bg-[radial-gradient(480px_200px_at_50%_0%,rgba(248,113,113,0.1),transparent_70%)] px-6 py-12 text-center text-white shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-white">
        Couldn&apos;t load the feed
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/65">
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
      <p className="text-sm font-medium text-white/75">Couldn&apos;t load more posts.</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} h-10 border border-white/15 bg-white/[0.06] px-5 text-xs text-white hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/15`}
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
      className="mb-4 flex items-center gap-3 rounded-2xl border border-[#7c3aed]/30 bg-[#7c3aed]/10 px-4 py-3 text-sm text-[#d8b4fe] shadow-[0_0_30px_rgba(124,58,237,0.12)]"
    >
      <LoaderCircle size={18} aria-hidden="true" className="shrink-0 animate-spin" />
      The server is waking up. This can take up to a minute on the first visit.
    </p>
  );
}

export function EndOfFeed() {
  return (
    <p className="flex items-center justify-center gap-3 py-8 text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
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
      <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-white">
        No posts match your filters
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/65">
        Try a different search or clear a filter to see all posts.
      </p>
      <button
        type="button"
        onClick={onClearFilters}
        className={`${BUTTON_BASE} mt-6 border border-white/15 bg-white/[0.06] text-white hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/15`}
      >
        <Plus size={18} aria-hidden="true" />
        Clear filters
      </button>
    </div>
  );
}

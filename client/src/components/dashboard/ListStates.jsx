import { Link } from 'react-router-dom';
import { CloudOff, LoaderCircle, RefreshCw } from 'lucide-react';

export const BUTTON_BASE =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 disabled:cursor-not-allowed disabled:opacity-60';

export function ListSkeleton({ count = 3 }) {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {Array.from({ length: count }, (_value, index) => (
        <li
          key={index}
          className="rounded-3xl border border-line bg-surface p-4 shadow-lg shadow-black/20 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <div className="skeleton h-6 w-16 rounded-full motion-safe:animate-shimmer" />
            <div className="skeleton h-6 w-16 rounded-full motion-safe:animate-shimmer" />
            <div className="skeleton ml-auto h-4 w-14 rounded-md motion-safe:animate-shimmer" />
          </div>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="skeleton h-5 w-3/5 rounded-md motion-safe:animate-shimmer" />
              <div className="skeleton h-3.5 w-2/5 rounded-md motion-safe:animate-shimmer" />
            </div>
            <div className="skeleton h-6 w-16 rounded-md motion-safe:animate-shimmer" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function ListError({ title, message, onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="rounded-[2rem] border border-danger/30 bg-surface px-6 py-12 text-center"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} mt-6 bg-accent-600 text-white hover:bg-accent-700`}
      >
        <RefreshCw size={18} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function PaginationError({ message = "Couldn't load more.", onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-danger/30 bg-surface px-5 py-5 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-sm text-ink-dim">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} border border-line bg-surface-2 text-ink hover:bg-white/10`}
      >
        <RefreshCw size={16} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function EmptyList({ icon: Icon, title, message, ctaTo, ctaLabel, ctaIcon: CtaIcon }) {
  return (
    <div className="rounded-[2rem] border border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-600/15 text-accent-400">
        <Icon size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">{message}</p>
      {ctaTo && ctaLabel ? (
        <Link to={ctaTo} className={`${BUTTON_BASE} mt-6 bg-accent-600 text-white hover:bg-accent-700`}>
          {CtaIcon ? <CtaIcon size={18} aria-hidden="true" /> : null}
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function LoadingMore({ label = 'Loading more…' }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-ink-dim">
      <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-accent-400" />
      {label}
    </p>
  );
}

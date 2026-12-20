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
          className="rounded-3xl bg-white p-4 shadow-lg shadow-black/30 sm:p-5"
        >
          <div className="flex items-center gap-2">
            <div className="h-6 w-16 animate-pulse rounded-full bg-neutral-200" />
            <div className="h-6 w-16 animate-pulse rounded-full bg-neutral-200" />
            <div className="ml-auto h-4 w-14 animate-pulse rounded-md bg-neutral-200" />
          </div>
          <div className="mt-4 flex items-start justify-between gap-4">
            <div className="flex-1 space-y-2">
              <div className="h-5 w-3/5 animate-pulse rounded-md bg-neutral-200" />
              <div className="h-3.5 w-2/5 animate-pulse rounded-md bg-neutral-200" />
            </div>
            <div className="h-6 w-16 animate-pulse rounded-md bg-neutral-200" />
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
      className="rounded-3xl border border-red-200 bg-white px-6 py-12 text-center text-neutral-950 shadow-2xl shadow-black/40"
    >
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
        <CloudOff size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} mt-6 bg-[#8430f5] text-white hover:bg-[#7323dc]`}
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
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-white px-5 py-5 text-center text-neutral-950 shadow-lg shadow-black/30 sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-sm text-neutral-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} border border-neutral-300 bg-neutral-100 text-neutral-900 hover:bg-neutral-200`}
      >
        <RefreshCw size={16} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function EmptyList({ icon: Icon, title, message, ctaTo, ctaLabel, ctaIcon: CtaIcon }) {
  return (
    <div className="rounded-3xl bg-white px-6 py-12 text-center text-neutral-950 shadow-2xl shadow-black/40">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8430f5]/10 text-[#7c3aed]">
        <Icon size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-neutral-950">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">{message}</p>
      {ctaTo && ctaLabel ? (
        <Link to={ctaTo} className={`${BUTTON_BASE} mt-6 bg-[#8430f5] text-white hover:bg-[#7323dc]`}>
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

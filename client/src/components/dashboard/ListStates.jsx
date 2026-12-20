import { Link } from 'react-router-dom';
import { CloudOff, LoaderCircle, RefreshCw } from 'lucide-react';

export const BUTTON_BASE =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] disabled:cursor-not-allowed disabled:opacity-60';

export function ListSkeleton({ count = 3 }) {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {Array.from({ length: count }, (_value, index) => (
        <li
          key={index}
          className="flex items-center gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4"
        >
          <div className="h-11 w-11 shrink-0 animate-pulse rounded-2xl bg-white/10" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-2/5 animate-pulse rounded-md bg-white/10" />
            <div className="h-3 w-3/5 animate-pulse rounded-md bg-white/10" />
          </div>
          <div className="h-6 w-14 animate-pulse rounded-md bg-white/10" />
        </li>
      ))}
    </ul>
  );
}

export function ListError({ title, message, onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="rounded-3xl border border-red-500/25 bg-white/[0.03] px-6 py-12 text-center"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/25 bg-red-500/10 text-red-400">
        <CloudOff size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-sm font-extrabold uppercase tracking-[0.14em] text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-white/50">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} mt-5 bg-[#7c3aed] text-white hover:bg-[#6d28d9]`}
      >
        <RefreshCw size={15} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function PaginationError({ message = "Couldn't load more.", onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-white/[0.03] px-5 py-4 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-xs text-white/70">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} border border-white/15 bg-white/[0.06] text-white hover:bg-white/10`}
      >
        <RefreshCw size={14} aria-hidden="true" className={retrying ? 'animate-spin' : undefined} />
        Retry
      </button>
    </div>
  );
}

export function EmptyList({
  icon: Icon,
  title = 'Nothing here yet',
  message,
  ctaTo,
  ctaLabel,
  ctaIcon: CtaIcon,
}) {
  return (
    <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] px-6 py-14 text-center">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7c3aed]/30 bg-[#7c3aed]/15 text-[#a855f7]">
        <Icon size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-sm font-extrabold uppercase tracking-[0.16em] text-white">
        {title}
      </h2>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-white/50">{message}</p>
      {ctaTo && ctaLabel ? (
        <Link to={ctaTo} className={`${BUTTON_BASE} mt-5 bg-[#7c3aed] text-white hover:bg-[#6d28d9]`}>
          {CtaIcon ? <CtaIcon size={15} aria-hidden="true" /> : null}
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function LoadingMore({ label = 'Loading more…' }) {
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-6 text-xs text-white/50">
      <LoaderCircle size={16} aria-hidden="true" className="animate-spin text-[#a855f7]" />
      {label}
    </p>
  );
}

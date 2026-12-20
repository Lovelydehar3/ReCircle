import { Link } from 'react-router-dom';
import { CloudOff, LoaderCircle, RefreshCw } from 'lucide-react';

export const BUTTON_BASE =
  'inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 text-xs font-bold uppercase tracking-[0.12em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] disabled:cursor-not-allowed disabled:opacity-60';

const PRIMARY_BUTTON =
  'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] hover:brightness-110 hover:shadow-[0_12px_32px_rgba(124,58,237,0.45)] active:scale-95';

export function ListSkeleton({ count = 3 }) {
  return (
    <ul aria-hidden="true" className="space-y-3">
      {Array.from({ length: count }, (_value, index) => (
        <li
          key={index}
          className="flex items-center gap-4 rounded-[24px] border border-white/[0.06] bg-[#111115] p-4 sm:p-5"
        >
          <div className="skeleton h-11 w-11 shrink-0 rounded-2xl motion-safe:animate-shimmer" />
          <div className="flex-1 space-y-2">
            <div className="skeleton h-4 w-2/5 rounded-md motion-safe:animate-shimmer" />
            <div className="skeleton h-3 w-3/5 rounded-md motion-safe:animate-shimmer" />
          </div>
          <div className="skeleton h-6 w-14 rounded-md motion-safe:animate-shimmer" />
        </li>
      ))}
    </ul>
  );
}

export function ListError({ title, message, onRetry, retrying = false }) {
  return (
    <div
      role="alert"
      className="rounded-[28px] border border-red-500/25 bg-[#111115]/90 bg-[radial-gradient(420px_180px_at_50%_0%,rgba(248,113,113,0.08),transparent_70%)] px-6 py-12 text-center backdrop-blur-xl"
    >
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
        <CloudOff size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-sm font-black uppercase tracking-[0.14em] text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-white/60">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} ${PRIMARY_BUTTON} mt-5`}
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
      className="flex flex-col items-center gap-3 rounded-2xl border border-red-500/25 bg-red-500/[0.06] px-5 py-4 text-center sm:flex-row sm:justify-between sm:text-left"
    >
      <p className="text-xs font-medium text-white/75">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className={`${BUTTON_BASE} border border-white/15 bg-white/[0.06] text-white hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/15`}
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
    <div className="rounded-[28px] border border-white/[0.08] bg-[#111115]/90 bg-[radial-gradient(420px_180px_at_50%_0%,rgba(124,58,237,0.14),transparent_70%)] px-6 py-14 text-center backdrop-blur-xl">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#7c3aed]/35 bg-[#7c3aed]/15 text-[#c4b5fd] shadow-[0_0_26px_rgba(124,58,237,0.25)]">
        <Icon size={24} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-sm font-black uppercase tracking-[0.16em] text-white">{title}</h2>
      <p className="mx-auto mt-2 max-w-xs text-xs leading-relaxed text-white/60">{message}</p>
      {ctaTo && ctaLabel ? (
        <Link to={ctaTo} className={`${BUTTON_BASE} ${PRIMARY_BUTTON} mt-5`}>
          {CtaIcon ? <CtaIcon size={15} aria-hidden="true" /> : null}
          {ctaLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function LoadingMore({ label = 'Loading more…' }) {
  return (
    <p
      role="status"
      className="flex items-center justify-center gap-2 py-6 text-xs font-semibold uppercase tracking-[0.12em] text-white/60"
    >
      <LoaderCircle size={16} aria-hidden="true" className="animate-spin text-[#a855f7]" />
      {label}
    </p>
  );
}

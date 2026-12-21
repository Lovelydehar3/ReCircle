import { LoaderCircle, Recycle } from 'lucide-react';

export default function AuthLoader({ label = 'Checking your session…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex min-h-dvh flex-col items-center justify-center gap-5 overflow-hidden px-4"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="glow-purple left-1/2 top-1/2 h-[24rem] w-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
      </div>
      <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-accent-600 shadow-[0_0_36px_rgb(var(--accent-600-rgb)/0.5)]">
        <Recycle size={28} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <p className="relative flex items-center gap-2 text-sm font-semibold text-white/65">
        <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-accent-400" />
        {label}
      </p>
    </div>
  );
}

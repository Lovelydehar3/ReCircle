import { LoaderCircle, Recycle } from 'lucide-react';

export default function AuthLoader({ label = 'Checking your session…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4"
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-accent-600 shadow-lg shadow-accent-600/20">
        <Recycle size={26} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <p className="flex items-center gap-2 text-sm font-medium text-ink-dim">
        <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-accent-400" />
        {label}
      </p>
    </div>
  );
}

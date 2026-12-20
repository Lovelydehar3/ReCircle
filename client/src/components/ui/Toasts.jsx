export default function Toasts({ toasts }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:inset-x-auto md:right-6 md:bottom-6 md:items-end md:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-sm text-ink shadow-xl shadow-black/40 motion-safe:animate-toast-in"
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold leading-none ${
                isError ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'
              }`}
            >
              {isError ? '!' : 'OK'}
            </span>
            <p className="leading-snug">{toast.message}</p>
          </div>
        );
      })}
    </div>
  );
}

export default function Toasts({ toasts }) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4 md:inset-x-auto md:bottom-6 md:right-6 md:items-end md:px-0"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        return (
          <div
            key={toast.id}
            role={isError ? 'alert' : 'status'}
            className="pointer-events-auto flex max-w-sm items-start gap-3 rounded-2xl border border-white/10 bg-[#111115]/95 px-4 py-3 text-sm text-white shadow-[0_20px_50px_rgba(0,0,0,0.55),0_0_32px_rgb(var(--accent-600-rgb)/0.12)] backdrop-blur-xl motion-safe:animate-toast-in"
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-[10px] font-black leading-none ${
                isError
                  ? 'border-red-500/30 bg-red-500/15 text-red-400'
                  : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
              }`}
            >
              {isError ? '!' : 'OK'}
            </span>
            <p className="pt-0.5 leading-snug text-white/85">{toast.message}</p>
          </div>
        );
      })}
    </div>
  );
}

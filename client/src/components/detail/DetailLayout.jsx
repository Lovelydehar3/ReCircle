import { ArrowLeft } from 'lucide-react';
import { getInitials } from '../../lib/postFormat';

export function BackButton({ onBack }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-50 px-4 text-xs font-bold uppercase tracking-[0.12em] text-neutral-700 backdrop-blur-xl transition-all duration-200 hover:border-accent-600/50 hover:bg-accent-600/10 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95"
    >
      <ArrowLeft size={15} aria-hidden="true" />
      Back
    </button>
  );
}

export function DetailLayout({ onBack, children, footer = null }) {
  return (
    <section className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
      <BackButton onBack={onBack} />
      <article className="cinematic-card mt-4 overflow-hidden rounded-[32px] border-neutral-200 bg-white p-5 text-neutral-950 sm:p-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
          {children}
        </div>
        {footer ? (
          <div className="mt-6 border-t border-neutral-200 pt-5">
            {footer}
          </div>
        ) : null}
      </article>
    </section>
  );
}

export function DetailImage({ src, alt, onError, fallback, className = '' }) {
  return (
    <div
      className={`group relative aspect-square max-h-[380px] w-full overflow-hidden rounded-[24px] border border-neutral-200 bg-neutral-50 ${className}`}
    >
      {src ? (
        <img
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={onError}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          alt={alt}
        />
      ) : (
        fallback
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111]/60 via-transparent to-transparent"
      />
    </div>
  );
}

export function InfoTile({ label, value, icon: Icon = null, fullWidth = false }) {
  return (
    <div
      className={`rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3 transition-colors duration-200 hover:border-accent-600/35 ${
        fullWidth ? 'col-span-2' : ''
      }`}
    >
      <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-accent-800">
        {Icon ? <Icon size={12} aria-hidden="true" className="shrink-0" /> : null}
        <span className="truncate">{label}</span>
      </p>
      <p className="mt-1 break-words text-sm font-bold leading-snug tracking-tight text-neutral-950">
        {value}
      </p>
    </div>
  );
}

export function InfoTileGrid({ items = [] }) {
  if (!items.length) return null;
  const isOdd = items.length % 2 === 1;

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((item, index) => (
        <InfoTile
          key={item.label}
          label={item.label}
          value={item.value}
          icon={item.icon}
          fullWidth={isOdd && index === items.length - 1}
        />
      ))}
    </div>
  );
}

export function SellerCard({ name, department, year }) {
  const displayName = name || 'Former member';
  const meta = [department, year ? `Year ${year}` : null].filter(Boolean).join(' · ');

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 px-4 py-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent-600/35 bg-gradient-to-br from-accent-600/30 to-alt-500/15 text-xs font-bold text-accent-800 shadow-[0_0_18px_rgb(var(--accent-600-rgb)/0.2)]"
      >
        {getInitials(displayName)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold leading-tight tracking-tight text-neutral-950">
          {displayName}
        </p>
        {meta ? (
          <p className="mt-0.5 truncate text-xs text-neutral-500">{meta}</p>
        ) : null}
      </div>
    </div>
  );
}

export function ContactSection({ heading = 'Contact seller', items = [] }) {
  if (!items.length) return null;

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-800">
        {heading}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const external = item.href?.startsWith('https://');
          const content = (
            <>
              {Icon ? <Icon size={15} aria-hidden="true" className="shrink-0" /> : null}
              <span className="truncate">{item.text}</span>
            </>
          );
          const cls =
            'inline-flex h-10 w-full max-w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-4 text-xs font-bold text-white shadow-[0_8px_24px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_10px_30px_rgb(var(--accent-600-rgb)/0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95 sm:w-auto sm:justify-start sm:text-sm';

          if (item.href) {
            return (
              <a
                key={item.key || item.text}
                href={item.href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className={cls}
              >
                {content}
              </a>
            );
          }

          return (
            <span key={item.key || item.text} className={cls}>
              {content}
            </span>
          );
        })}
      </div>
    </div>
  );
}

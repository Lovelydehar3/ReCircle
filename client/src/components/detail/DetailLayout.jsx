import { ArrowLeft } from 'lucide-react';
import { getInitials } from '../../lib/postFormat';

export function BackButton({ onBack }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 text-xs font-semibold text-ink transition-colors duration-150 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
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
      <article className="mt-4 overflow-hidden rounded-3xl bg-white p-5 text-neutral-950 shadow-2xl shadow-black/40 [color-scheme:light] sm:p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:items-start">
          {children}
        </div>
        {footer ? (
          <div className="mt-5 border-t border-neutral-200 pt-4">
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
      className={`aspect-square max-h-[380px] w-full overflow-hidden rounded-xl bg-neutral-100 ${className}`}
    >
      {src ? (
        <img
          src={src}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={onError}
          className="h-full w-full object-cover"
          alt={alt}
        />
      ) : (
        fallback
      )}
    </div>
  );
}

export function InfoTile({ label, value, icon: Icon = null, fullWidth = false }) {
  return (
    <div
      className={`rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5 ${
        fullWidth ? 'col-span-2' : ''
      }`}
    >
      <p className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#4c1d95]">
        {Icon ? <Icon size={12} aria-hidden="true" className="shrink-0" /> : null}
        <span className="truncate">{label}</span>
      </p>
      <p className="mt-0.5 break-words text-sm font-semibold leading-snug text-neutral-950">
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
    <div className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-2.5">
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8430f5]/12 text-xs font-bold text-[#7c3aed]"
      >
        {getInitials(displayName)}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold leading-tight text-neutral-950">
          {displayName}
        </p>
        {meta ? (
          <p className="mt-0.5 truncate text-xs text-neutral-600">{meta}</p>
        ) : null}
      </div>
    </div>
  );
}

export function ContactSection({ heading = 'Contact seller', items = [] }) {
  if (!items.length) return null;

  return (
    <div>
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4c1d95]">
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
            'inline-flex h-10 w-full max-w-full items-center justify-center gap-2 rounded-full bg-[#8430f5] px-4 text-xs font-semibold text-white transition-colors duration-150 hover:bg-[#7323dc] sm:w-auto sm:justify-start sm:text-sm';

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

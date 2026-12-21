import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { cardReveal, cardRevealTransition } from '../../lib/motion';
import { getInitials } from '../../lib/postFormat';
import SectionHeading from '../ui/SectionHeading';

export const GLASS_CARD =
  'rounded-[32px] border border-neutral-200 bg-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl';

export function DashboardSidebar({ user, tabs, activeTab, onSelectTab }) {
  const displayName = user?.name || 'Student';
  const shortName = displayName.split(/\s+/)[0] || displayName;

  return (
    <>
      {/* Mobile / tablet icon-only tab row (<1024px, TechPlus style) */}
      <nav
        aria-label="Dashboard sections"
        className="mb-5 grid grid-cols-7 gap-1.5 sm:gap-2 lg:hidden"
      >
        {tabs.map((tab) => {
          const active = tab.value === activeTab;
          const Icon = tab.icon;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => onSelectTab(tab.value)}
              aria-current={active ? 'page' : undefined}
              aria-label={tab.label}
              title={tab.label}
              className={`inline-flex h-10 w-full items-center justify-center rounded-2xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 sm:h-11 ${
                active
                  ? 'bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_0_20px_rgb(var(--accent-600-rgb)/0.35)] ring-1 ring-white/15'
                  : 'border border-white/[0.08] bg-white/[0.04] text-white/55 hover:border-white/20 hover:bg-white/[0.08] hover:text-white'
              }`}
            >
              {Icon ? <Icon size={17} aria-hidden="true" /> : null}
              <span className="sr-only">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Desktop sticky sidebar (>=1024px) */}
      <aside className="hidden w-[270px] shrink-0 self-start lg:sticky lg:top-20 lg:block xl:w-[280px]">
        <div className="space-y-4">
          <div className={`${GLASS_CARD} flex items-center gap-3 rounded-[24px] p-4`}>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent-600/50 bg-gradient-to-br from-accent-600/30 to-alt-500/15 text-sm font-bold uppercase text-accent-800 shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.25)]"
            >
              {getInitials(displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold uppercase tracking-wide text-neutral-950">
                {shortName}
              </p>
              {user?.email ? (
                <p className="mt-0.5 truncate text-xs text-neutral-500">{user.email}</p>
              ) : null}
            </div>
          </div>

          <nav aria-label="Dashboard navigation" className={`${GLASS_CARD} rounded-[24px] p-3`}>
            <ul className="space-y-1">
              {tabs.map((tab) => {
                const active = tab.value === activeTab;
                const Icon = tab.icon;
                return (
                  <li key={tab.value}>
                    <button
                      type="button"
                      onClick={() => onSelectTab(tab.value)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
                        active
                          ? 'bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_0_24px_rgb(var(--accent-600-rgb)/0.35)] ring-1 ring-white/15'
                          : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950'
                      }`}
                    >
                      {Icon ? (
                        <Icon
                          size={16}
                          aria-hidden="true"
                          className={active ? 'text-white' : 'text-accent-800'}
                        />
                      ) : null}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <p className="flex items-center justify-center gap-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-neutral-400">
            <span className="h-px w-8 bg-neutral-200" aria-hidden="true" />
            ReCircle
            <span className="h-px w-8 bg-neutral-200" aria-hidden="true" />
          </p>
        </div>
      </aside>
    </>
  );
}

export function DashboardTabHeader({ title, subtitle }) {
  return <SectionHeading as="h1" title={title} subtitle={subtitle} className="mb-6" />;
}

export function DashboardStatCard({ label, value }) {
  return (
    <div className="cinematic-card relative overflow-hidden rounded-[24px] border-neutral-200 bg-white p-5 md:p-6">
      <dt className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 sm:text-[11px]">
        {label}
      </dt>
      <dd className="mt-2.5 break-words text-2xl font-extrabold leading-none tracking-tight text-neutral-950 sm:text-3xl">
        {value}
      </dd>
    </div>
  );
}

export function DashboardSection({
  id,
  icon: Icon,
  title,
  badge,
  children,
  className = '',
}) {
  return (
    <section aria-labelledby={id} className={`${GLASS_CARD} p-5 md:p-8 ${className}`}>
      {title ? (
        <div className="flex flex-wrap items-center gap-3">
          {Icon ? (
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent-600/35 bg-accent-600/15 text-accent-800 shadow-[0_0_24px_rgb(var(--accent-600-rgb)/0.22)]">
              <Icon size={19} aria-hidden="true" />
            </span>
          ) : null}
          <h2
            id={id}
            className="text-base font-black uppercase tracking-[0.04em] text-neutral-950 sm:text-lg"
          >
            {title}
          </h2>
          {badge ? <span className="tag ml-auto">{badge}</span> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function DashboardListRow({
  to,
  state,
  icon: Icon,
  title,
  chips = [],
  meta,
  priceLabel,
  priceValue,
  priceTone = 'text-neutral-950',
  editTo,
  index = 0,
}) {
  const mainContent = (
    <>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-accent-600/30 bg-accent-600/15 text-accent-800 shadow-[0_0_18px_rgb(var(--accent-600-rgb)/0.18)] sm:h-11 sm:w-11"
      >
        {Icon ? <Icon size={18} /> : null}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-bold tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-600 sm:text-base">
          {title}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 sm:gap-2">
          {chips.map((chip) => (
            <span
              key={chip.label}
              className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${chip.className}`}
            >
              {chip.icon ? <chip.icon size={11} aria-hidden="true" /> : null}
              {chip.label}
            </span>
          ))}
          {meta ? <span className="truncate text-xs text-neutral-500">{meta}</span> : null}
        </div>
      </div>

      {priceValue !== undefined || to ? (
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {priceValue !== undefined ? (
            <div className="hidden text-right sm:block">
              {priceLabel ? (
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">
                  {priceLabel}
                </p>
              ) : null}
              <p className={`mt-0.5 whitespace-nowrap text-sm font-black tracking-tight sm:text-base ${priceTone}`}>
                {priceValue}
              </p>
            </div>
          ) : null}
          {to ? (
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="text-neutral-400 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent-600"
            />
          ) : null}
        </div>
      ) : null}
    </>
  );

  const hasMobileBar = priceValue !== undefined || Boolean(editTo);
  const mobileBar = hasMobileBar ? (
    <div className="flex items-center justify-between gap-3 border-t border-neutral-100 px-3.5 py-2.5 sm:hidden">
      {priceValue !== undefined ? (
        <div className="flex min-w-0 items-baseline gap-2">
          {priceLabel ? (
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">
              {priceLabel}
            </span>
          ) : null}
          <span className={`truncate whitespace-nowrap text-sm font-black tracking-tight ${priceTone}`}>
            {priceValue}
          </span>
        </div>
      ) : (
        <span />
      )}
      {editTo ? (
        <Link
          to={editTo}
          aria-label={`Edit ${title}`}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-accent-600/25 bg-accent-600/10 px-3.5 text-xs font-bold text-accent-800 hover:bg-accent-700 hover:text-white"
        >
          Edit
        </Link>
      ) : null}
    </div>
  ) : null;

  const rowCls =
    'cinematic-card group overflow-hidden rounded-[24px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';

  return (
    <m.li {...cardReveal} transition={cardRevealTransition(index)}>
      {editTo && to ? (
        <div className={`${rowCls} flex flex-col sm:flex-row sm:items-center`}>
          <Link to={to} state={state} className="flex min-w-0 flex-1 items-center gap-3 p-3.5 sm:gap-4 sm:p-5">
            {mainContent}
          </Link>
          {mobileBar}
          <Link
            to={editTo}
            aria-label={`Edit ${title}`}
            className="mr-4 hidden min-h-11 shrink-0 items-center gap-1.5 rounded-full border border-accent-600/25 bg-accent-600/10 px-4 text-xs font-bold text-accent-800 hover:bg-accent-700 hover:text-white sm:inline-flex"
          >
            Edit
          </Link>
        </div>
      ) : to ? (
        <div className={rowCls}>
          <Link to={to} state={state} className="flex min-w-0 items-center gap-3 p-3.5 sm:gap-4 sm:p-5">
            {mainContent}
          </Link>
          {mobileBar}
        </div>
      ) : (
        <div className={rowCls}>
          <div className="flex min-w-0 items-center gap-3 p-3.5 sm:gap-4 sm:p-5">
            {mainContent}
          </div>
          {mobileBar}
        </div>
      )}
    </m.li>
  );
}

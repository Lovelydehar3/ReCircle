import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { cardReveal, cardRevealTransition } from '../../lib/motion';
import { getInitials } from '../../lib/postFormat';
import SectionHeading from '../ui/SectionHeading';

export const GLASS_CARD =
  'rounded-[32px] border border-white/[0.06] bg-[#111115]/90 bg-[radial-gradient(600px_200px_at_0%_0%,rgba(124,58,237,0.13),transparent_65%)] shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl';

export function DashboardSidebar({ user, tabs, activeTab, onSelectTab }) {
  const displayName = user?.name || 'Student';
  const shortName = displayName.split(/\s+/)[0] || displayName;

  return (
    <>
      {/* Mobile / tablet horizontal pill nav (<1024px) */}
      <nav
        aria-label="Dashboard sections"
        className="-mx-1 mb-5 flex gap-2 overflow-x-auto px-1 py-1 scrollbar-slim lg:hidden"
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
              className={`inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full px-4 text-[10px] font-bold uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                active
                  ? 'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_0_22px_rgba(124,58,237,0.35)] ring-1 ring-white/15'
                  : 'border border-white/10 bg-white/[0.04] text-white/60 hover:border-white/20 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              {Icon ? <Icon size={13} aria-hidden="true" /> : null}
              {tab.label}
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
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/50 bg-gradient-to-br from-[#7c3aed]/30 to-[#6366f1]/15 text-sm font-bold uppercase text-[#e9d5ff] shadow-[0_0_22px_rgba(124,58,237,0.25)]"
            >
              {getInitials(displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold uppercase tracking-wide text-white">
                {shortName}
              </p>
              {user?.email ? (
                <p className="mt-0.5 truncate text-xs text-white/60">{user.email}</p>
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
                      className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                        active
                          ? 'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_0_24px_rgba(124,58,237,0.35)] ring-1 ring-white/15'
                          : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      {Icon ? (
                        <Icon
                          size={16}
                          aria-hidden="true"
                          className={active ? 'text-white' : 'text-[#a855f7]/70'}
                        />
                      ) : null}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <p className="flex items-center justify-center gap-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/40">
            <span className="h-px w-8 bg-white/10" aria-hidden="true" />
            ReCircle
            <span className="h-px w-8 bg-white/10" aria-hidden="true" />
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
    <div className="cinematic-card relative overflow-hidden rounded-[24px] border-white/[0.06] bg-[#111115] bg-[radial-gradient(320px_140px_at_0%_0%,rgba(124,58,237,0.18),transparent_70%)] p-5 md:p-6">
      <dt className="truncate text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 sm:text-[11px]">
        {label}
      </dt>
      <dd className="mt-2.5 break-words bg-gradient-to-r from-white via-[#e9d5ff] to-[#a855f7] bg-clip-text text-2xl font-black leading-none tracking-tight text-transparent sm:text-3xl">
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
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/35 bg-[#7c3aed]/15 text-[#c4b5fd] shadow-[0_0_24px_rgba(124,58,237,0.22)]">
              <Icon size={19} aria-hidden="true" />
            </span>
          ) : null}
          <h2
            id={id}
            className="text-base font-black uppercase tracking-[0.04em] text-white sm:text-lg"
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
  priceTone = 'text-white',
  index = 0,
}) {
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/30 bg-[#7c3aed]/15 text-[#c4b5fd] shadow-[0_0_18px_rgba(124,58,237,0.18)]"
      >
        {Icon ? <Icon size={18} /> : null}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-[#c4b5fd] sm:text-base">
          {title}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span
              key={chip.label}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${chip.className}`}
            >
              {chip.icon ? <chip.icon size={11} aria-hidden="true" /> : null}
              {chip.label}
            </span>
          ))}
          {meta ? <span className="truncate text-xs text-white/60">{meta}</span> : null}
        </div>
      </div>

      {priceValue !== undefined || to ? (
        <div className="flex shrink-0 items-center gap-3">
          {priceValue !== undefined ? (
            <div className="text-right">
              {priceLabel ? (
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
                  {priceLabel}
                </p>
              ) : null}
              <p className={`mt-0.5 text-sm font-black tracking-tight sm:text-base ${priceTone}`}>
                {priceValue}
              </p>
            </div>
          ) : null}
          {to ? (
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="text-white/45 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-[#c4b5fd]"
            />
          ) : null}
        </div>
      ) : null}
    </>
  );

  const rowCls =
    'cinematic-card group flex items-center gap-3.5 rounded-[24px] border-white/[0.06] bg-[#111115] p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] sm:gap-4 sm:p-5';

  return (
    <m.li {...cardReveal} transition={cardRevealTransition(index)}>
      {to ? (
        <Link to={to} state={state} className={rowCls}>
          {inner}
        </Link>
      ) : (
        <div className={rowCls}>{inner}</div>
      )}
    </m.li>
  );
}

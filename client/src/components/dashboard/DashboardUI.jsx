import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { getInitials } from '../../lib/postFormat';

export const GLASS_CARD =
  'rounded-3xl border border-white/[0.08] bg-white/[0.03] bg-[radial-gradient(600px_180px_at_0%_0%,rgba(124,58,237,0.08),transparent_65%)]';

export function DashboardSidebar({ user, tabs, activeTab, onSelectTab }) {
  const displayName = user?.name || 'Student';
  const shortName = displayName.split(/\s+/)[0] || displayName;

  return (
    <>
      {/* Mobile / tablet horizontal pill nav (<1024px) */}
      <nav
        aria-label="Dashboard sections"
        className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 py-1 scrollbar-slim lg:hidden"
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
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                active
                  ? 'bg-[#7c3aed] text-white ring-1 ring-white/25'
                  : 'border border-white/[0.08] bg-white/[0.03] text-white/55 hover:bg-white/[0.07] hover:text-white'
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
          <div className={`${GLASS_CARD} flex items-center gap-3 p-4`}>
            <span
              aria-hidden="true"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/60 bg-[#7c3aed]/15 text-sm font-bold uppercase text-[#c4b5fd]"
            >
              {getInitials(displayName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold uppercase tracking-wide text-white">
                {shortName}
              </p>
              {user?.email ? (
                <p className="truncate text-xs text-white/50">{user.email}</p>
              ) : null}
            </div>
          </div>

          <nav
            aria-label="Dashboard navigation"
            className={`${GLASS_CARD} p-3`}
          >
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
                      className={`flex h-11 w-full items-center gap-3 rounded-2xl px-3.5 text-left text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                        active
                          ? 'bg-[#7c3aed] text-white ring-1 ring-white/25'
                          : 'text-white/50 hover:bg-white/[0.05] hover:text-white'
                      }`}
                    >
                      {Icon ? (
                        <Icon
                          size={16}
                          aria-hidden="true"
                          className={active ? 'text-white' : 'text-white/50'}
                        />
                      ) : null}
                      <span className="truncate">{tab.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <p className="flex items-center justify-center gap-3 pt-1 text-[10px] font-semibold uppercase tracking-[0.26em] text-white/30">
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
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-extrabold uppercase leading-none tracking-tight text-white sm:text-3xl">
        {title}
      </h1>
      {subtitle ? (
        <p className="mt-2 text-xs text-white/50 sm:text-sm">{subtitle}</p>
      ) : null}
    </div>
  );
}

export function DashboardStatCard({ label, value }) {
  return (
    <div className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 bg-[radial-gradient(300px_120px_at_0%_0%,rgba(124,58,237,0.08),transparent_70%)] sm:p-5">
      <dt className="truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50 sm:text-[11px]">
        {label}
      </dt>
      <dd className="mt-2 break-words text-2xl font-extrabold leading-none tracking-tight text-[#a855f7] sm:text-3xl">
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
    <section
      aria-labelledby={id}
      className={`${GLASS_CARD} p-5 sm:p-6 ${className}`}
    >
      {title ? (
        <div className="flex flex-wrap items-center gap-3">
          {Icon ? (
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/30 bg-[#7c3aed]/15 text-[#a855f7]">
              <Icon size={18} aria-hidden="true" />
            </span>
          ) : null}
          <h2
            id={id}
            className="text-sm font-extrabold uppercase tracking-[0.06em] text-white sm:text-base"
          >
            {title}
          </h2>
          {badge ? (
            <span className="ml-auto inline-flex items-center rounded-full border border-[#7c3aed]/35 bg-[#7c3aed]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#c4b5fd]">
              {badge}
            </span>
          ) : null}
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
}) {
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/25 bg-[#7c3aed]/15 text-[#a855f7]"
      >
        {Icon ? <Icon size={18} /> : null}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-sm font-semibold text-white sm:text-base">
          {title}
        </h3>
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {chips.map((chip) => (
            <span
              key={chip.label}
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${chip.className}`}
            >
              {chip.icon ? <chip.icon size={11} aria-hidden="true" /> : null}
              {chip.label}
            </span>
          ))}
          {meta ? (
            <span className="truncate text-xs text-white/50">{meta}</span>
          ) : null}
        </div>
      </div>

      {priceValue !== undefined || to ? (
        <div className="flex shrink-0 items-center gap-3">
          {priceValue !== undefined ? (
            <div className="text-right">
              {priceLabel ? (
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/45">
                  {priceLabel}
                </p>
              ) : null}
              <p className={`mt-0.5 text-sm font-extrabold tracking-tight sm:text-base ${priceTone}`}>
                {priceValue}
              </p>
            </div>
          ) : null}
          {to ? (
            <ChevronRight
              size={16}
              aria-hidden="true"
              className="text-white/35 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-white/70"
            />
          ) : null}
        </div>
      ) : null}
    </>
  );

  const rowCls =
    'group flex items-center gap-3.5 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 transition-colors duration-150 hover:border-[#7c3aed]/45 hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] sm:gap-4 sm:p-4';

  return (
    <li>
      {to ? (
        <Link to={to} state={state} className={rowCls}>
          {inner}
        </Link>
      ) : (
        <div className={rowCls}>{inner}</div>
      )}
    </li>
  );
}

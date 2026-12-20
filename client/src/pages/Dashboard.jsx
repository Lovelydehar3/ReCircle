import { Link, useSearchParams } from 'react-router-dom';
import { Plus } from 'lucide-react';
import HistoryList from '../components/dashboard/HistoryList';
import ImpactCard from '../components/dashboard/ImpactCard';
import MyPostsList from '../components/dashboard/MyPostsList';
import StatsPanel from '../components/dashboard/StatsPanel';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../lib/postFormat';

const TABS = Object.freeze([
  { value: 'my', label: 'My posts' },
  { value: 'bought', label: 'Bought' },
  { value: 'sold', label: 'Sold' },
  { value: 'fulfilled', label: 'Fulfilled' },
]);
const TAB_VALUES = new Set(TABS.map((tab) => tab.value));

const CHIP =
  'inline-flex max-w-full items-center rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-700';

export default function Dashboard() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = TAB_VALUES.has(requestedTab) ? requestedTab : 'my';
  const activeTabLabel = TABS.find((tab) => tab.value === activeTab)?.label || 'My posts';

  const joinedDate = user?.createdAt ? new Date(user.createdAt) : null;
  const memberSince =
    joinedDate && !Number.isNaN(joinedDate.getTime())
      ? joinedDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : null;

  return (
    <div className="mx-auto w-full max-w-4xl">
      <section
        aria-labelledby="profile-name"
        className="rounded-3xl bg-white p-5 text-neutral-950 shadow-2xl shadow-black/40 sm:p-6"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#8430f5]/10 text-lg font-extrabold text-[#7c3aed] ring-2 ring-[#8430f5]/40 sm:h-20 sm:w-20 sm:text-xl"
            >
              {getInitials(user?.name || '')}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7c3aed]">
                Profile
              </p>
              <h1
                id="profile-name"
                className="mt-1.5 break-words text-2xl font-extrabold uppercase leading-none tracking-tight text-neutral-950 sm:text-3xl"
              >
                {user?.name || 'Student'}
              </h1>
              {user?.email ? (
                <p className="mt-2 break-all text-sm text-neutral-600">{user.email}</p>
              ) : null}
            </div>
          </div>

          <Link
            to="/create"
            className="hidden h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#8430f5] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#7323dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 md:inline-flex"
          >
            <Plus size={18} aria-hidden="true" />
            New post
          </Link>
        </div>

        {user?.department || user?.year || memberSince ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {user?.department ? <span className={CHIP}>{user.department}</span> : null}
            {user?.year ? <span className={CHIP}>Year {user.year}</span> : null}
            {memberSince ? (
              <span className={`${CHIP} border-[#8430f5]/25 bg-[#8430f5]/10 text-[#7c3aed]`}>
                Since {memberSince}
              </span>
            ) : null}
          </div>
        ) : null}
      </section>

      <div className="mt-6">
        <StatsPanel />
      </div>

      <div className="mt-4">
        <ImpactCard />
      </div>

      <div className="mt-8">
        <nav
          aria-label="Dashboard sections"
          className="-mx-1 flex gap-2 overflow-x-auto px-1 py-1 scrollbar-slim"
        >
          {TABS.map((tab) => {
            const active = tab.value === activeTab;
            return (
              <Link
                key={tab.value}
                to={tab.value === 'my' ? '/dashboard' : `/dashboard?tab=${tab.value}`}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex h-11 shrink-0 items-center rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.14em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
                  active
                    ? 'border-accent-600 bg-accent-600 text-white'
                    : 'border-line bg-surface text-ink-dim hover:bg-surface-2 hover:text-ink'
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4" role="region" aria-label={`${activeTabLabel} list`}>
          {activeTab === 'my' ? <MyPostsList /> : <HistoryList key={activeTab} tab={activeTab} />}
        </div>
      </div>
    </div>
  );
}

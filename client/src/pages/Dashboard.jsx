import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { m } from 'framer-motion';
import {
  Check,
  HandHeart,
  Package,
  Plus,
  Search,
  ShoppingBag,
  Tag,
  User,
  Users,
} from 'lucide-react';
import {
  DashboardListRow,
  DashboardSidebar,
  DashboardTabHeader,
  GLASS_CARD,
} from '../components/dashboard/DashboardUI';
import HistoryList from '../components/dashboard/HistoryList';
import ImpactCard from '../components/dashboard/ImpactCard';
import { EmptyList, ListError, ListSkeleton } from '../components/dashboard/ListStates';
import MyPostsList from '../components/dashboard/MyPostsList';
import StatsPanel from '../components/dashboard/StatsPanel';
import ThemeSwitcher from '../components/dashboard/ThemeSwitcher';
import { useAuth } from '../hooks/useAuth';
import { fadeUp } from '../lib/motion';
import { getInitials } from '../lib/postFormat';
import { getMyLostFound, getMyTeams, getMyTeamRequests } from '../lib/simpleFeaturesApi';

const TABS = Object.freeze([
  { value: 'profile', label: 'Profile', icon: User },
  { value: 'my', label: 'My posts', icon: Package },
  { value: 'bought', label: 'Bought', icon: ShoppingBag },
  { value: 'sold', label: 'Sold', icon: Tag },
  { value: 'fulfilled', label: 'Fulfilled', icon: HandHeart },
  { value: 'lost-found', label: 'Lost & Found', icon: Search },
  { value: 'teams', label: 'Teams', icon: Users },
]);
const TAB_VALUES = new Set(TABS.map((tab) => tab.value));

const CHIP_PURPLE = 'border-accent-600/40 bg-accent-600/15 text-accent-800';
const CHIP_DONE = 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400';

function SimpleLostFoundMine() {
  const query = useInfiniteQuery({
    queryKey: ['lost-found', 'mine'],
    queryFn: ({ pageParam }) => getMyLostFound({ cursor: pageParam }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });
  const items = query.data?.pages.flatMap((page) => page.items) || [];
  const subtitle = query.isPending
    ? 'Loading your Lost & Found posts…'
    : `${items.length} ${items.length === 1 ? 'post' : 'posts'} in Lost & Found`;

  return (
    <div>
      <DashboardTabHeader title="Lost & Found" subtitle={subtitle} />
      {query.isPending ? <ListSkeleton /> : null}
      {query.isError ? (
        <ListError
          title="Couldn't load Lost & Found posts"
          message={query.error.message}
          onRetry={() => query.refetch()}
          retrying={query.isFetching}
        />
      ) : null}
      {!query.isPending && !query.isError && !items.length ? (
        <EmptyList
          icon={Search}
          title="Nothing here yet"
          message="Lost & Found posts you create will show up here."
          ctaTo="/create/lost-found"
          ctaLabel="Create a post"
          ctaIcon={Plus}
        />
      ) : null}
      {items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((post, index) => {
            const isDone = post.status === 'DONE';
            const chips = [
              {
                label: post.kind || post.status,
                className: CHIP_PURPLE,
              },
            ];
            if (isDone) {
              chips.push({
                label: 'Done',
                icon: Check,
                className: CHIP_DONE,
              });
            }
            const meta = [post.place, post.eventDate];
            if (post.resolverName) meta.push(`Resolved by ${post.resolverName}`);

            return (
              <DashboardListRow
                key={post._id}
                to={`/lost-found/${post._id}`}
                state={{ from: '/dashboard?tab=lost-found' }}
                icon={Search}
                title={post.itemName}
                chips={chips}
                meta={meta.filter(Boolean).join(' · ')}
                editTo={post.status === 'ACTIVE' ? `/lost-found/${post._id}/edit` : undefined}
                index={index}
              />
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function SimpleTeamsMine() {
  const [view, setView] = useState('teams');
  const teamsQuery = useInfiniteQuery({
    queryKey: ['teams', 'mine'],
    queryFn: ({ pageParam }) => getMyTeams({ cursor: pageParam }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });
  const requestsQuery = useInfiniteQuery({
    queryKey: ['teams', 'requests-mine'],
    queryFn: ({ pageParam }) => getMyTeamRequests({ cursor: pageParam }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });

  const isTeams = view === 'teams';
  const items = (isTeams ? teamsQuery.data?.pages : requestsQuery.data?.pages)?.flatMap((page) => page.items) || [];
  const pending = isTeams ? teamsQuery.isPending : requestsQuery.isPending;
  const error = isTeams ? teamsQuery.error : requestsQuery.error;
  const activeQuery = isTeams ? teamsQuery : requestsQuery;

  const subtitle = pending
    ? 'Loading your teams…'
    : `${items.length} ${isTeams ? (items.length === 1 ? 'team post' : 'team posts') : (items.length === 1 ? 'request' : 'requests')}`;

  const toggleClass = (active) =>
    `h-10 rounded-full px-4 text-[11px] font-bold uppercase tracking-[0.14em] transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
      active
        ? 'bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)] ring-1 ring-neutral-200'
        : 'border border-neutral-200 bg-neutral-50 text-neutral-500 hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950'
    }`;

  return (
    <div>
      <DashboardTabHeader title="Teams" subtitle={subtitle} />

      <div className="mb-5 flex gap-2">
        <button type="button" onClick={() => setView('teams')} className={toggleClass(isTeams)}>
          My teams
        </button>
        <button type="button" onClick={() => setView('requests')} className={toggleClass(!isTeams)}>
          My requests
        </button>
      </div>

      {pending ? <ListSkeleton /> : null}
      {error ? (
        <ListError
          title="Couldn't load teams"
          message={error.message}
          onRetry={() => activeQuery.refetch()}
          retrying={activeQuery.isFetching}
        />
      ) : null}
      {!pending && !error && items.length === 0 ? (
        <EmptyList
          icon={Users}
          title="Nothing here yet"
          message={
            isTeams
              ? 'Hackathon team posts you create will show up here.'
              : 'Join requests you send to teams will show up here.'
          }
          ctaTo={isTeams ? '/create/team' : '/teams'}
          ctaLabel={isTeams ? 'Create a team' : 'Browse teams'}
          ctaIcon={isTeams ? Plus : Search}
        />
      ) : null}

      {items.length > 0 ? (
        <ul className="space-y-3">
          {items.map((item, index) => {
            const isDone = item.status === 'DONE' || item.status === 'ACCEPTED';
            const chips = [
              {
                label: item.status,
                icon: isDone ? Check : undefined,
                className: isDone ? CHIP_DONE : CHIP_PURPLE,
              },
            ];

            if (isTeams) {
              return (
                <DashboardListRow
                  key={item._id}
                  to={`/teams/${item._id}`}
                  state={{ from: '/dashboard?tab=teams' }}
                  icon={Users}
                  title={item.hackathonName}
                  chips={chips}
                  meta={item.eventDate}
                  editTo={item.status === 'ACTIVE' ? `/teams/${item._id}/edit` : undefined}
                  index={index}
                />
              );
            }

            return (
              <DashboardListRow
                key={item._id}
                to={item.team?._id ? `/teams/${item.team._id}` : undefined}
                state={item.team?._id ? { from: '/dashboard?tab=teams' } : undefined}
                icon={Users}
                title={item.team?.hackathonName || 'Team'}
                chips={chips}
                meta={item.message || undefined}
                index={index}
              />
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

const PROFILE_CHIP =
  'inline-flex max-w-full items-center rounded-full border border-emerald-500/30 bg-emerald-500/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700';

function ProfileTab({ user }) {
  const joinedDate = user?.createdAt ? new Date(user.createdAt) : null;
  const memberSince =
    joinedDate && !Number.isNaN(joinedDate.getTime())
      ? joinedDate.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
      : null;

  return (
    <div className="space-y-5 sm:space-y-6">
      <m.section
        {...fadeUp}
        aria-labelledby="profile-name"
        className={`${GLASS_CARD} relative overflow-hidden p-5 md:p-8`}
      >
        <div
          aria-hidden="true"
          className="glow-purple -right-24 -top-28 h-64 w-64 rounded-full blur-3xl"
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-4">
            <span
              aria-hidden="true"
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[24px] border border-accent-600/55 bg-gradient-to-br from-accent-600/30 to-alt-500/15 text-xl font-black uppercase text-accent-800 shadow-[0_0_32px_rgb(var(--accent-600-rgb)/0.3)] sm:h-20 sm:w-20 sm:text-2xl"
            >
              {getInitials(user?.name || '')}
            </span>
            <div className="min-w-0">
              <h1
                id="profile-name"
                className="break-words text-2xl font-black uppercase leading-tight tracking-tight text-neutral-950 sm:text-3xl"
              >
                {user?.name || 'Student'}
              </h1>
              {user?.email ? (
                <p className="mt-1.5 break-all text-xs text-neutral-500 sm:text-sm">{user.email}</p>
              ) : null}
            </div>
          </div>

          <Link
            to="/create"
            className="btn-primary h-11 w-full shrink-0 px-5 text-sm sm:w-auto"
          >
            <Plus size={16} aria-hidden="true" />
            New post
          </Link>
        </div>

        {user?.department || user?.year || memberSince ? (
          <div className="relative mt-5 flex flex-wrap gap-2 border-t border-neutral-200 pt-4">
            {user?.department ? <span className={PROFILE_CHIP}>{user.department}</span> : null}
            {user?.year ? <span className={PROFILE_CHIP}>Year {user.year}</span> : null}
            {memberSince ? <span className={PROFILE_CHIP}>Since {memberSince}</span> : null}
          </div>
        ) : null}

        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-200 pt-4">
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-500">Colour theme</span>
          <ThemeSwitcher />
        </div>
      </m.section>

      <StatsPanel />

      <ImpactCard />
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const activeTab = TAB_VALUES.has(requestedTab) ? requestedTab : 'profile';
  const activeTabLabel = TABS.find((tab) => tab.value === activeTab)?.label || 'Profile';

  const handleSelectTab = (tabValue) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (tabValue === 'profile') next.delete('tab');
        else next.set('tab', tabValue);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-6">
        <DashboardSidebar
          user={user}
          tabs={TABS}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
        />

        <m.div
          key={activeTab}
          {...fadeUp}
          className="min-w-0 flex-1"
          role="region"
          aria-label={`${activeTabLabel} section`}
        >
          {activeTab === 'profile' ? (
            <ProfileTab user={user} />
          ) : activeTab === 'my' ? (
            <MyPostsList />
          ) : activeTab === 'lost-found' ? (
            <SimpleLostFoundMine />
          ) : activeTab === 'teams' ? (
            <SimpleTeamsMine />
          ) : (
            <HistoryList key={activeTab} tab={activeTab} />
          )}
        </m.div>
      </div>
    </div>
  );
}

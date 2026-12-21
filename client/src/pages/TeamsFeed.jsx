import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { CalendarDays, Inbox, RefreshCw, Users } from 'lucide-react';
import {
  CardGrid,
  CategorySelect,
  PageContainer,
  PageHeader,
  SearchBar,
} from '../components/feed/FeedLayout';
import { cardReveal, cardRevealTransition } from '../lib/motion';
import { getTeamFeed } from '../lib/simpleFeaturesApi';

const MODE_OPTIONS = [
  { value: '', label: 'Any mode' },
  { value: 'ONLINE', label: 'Online' },
  { value: 'OFFLINE', label: 'Offline' },
  { value: 'HYBRID', label: 'Hybrid' },
];

export default function TeamsFeed() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || '';
  const skill = params.get('skill') || '';
  const mode = params.get('mode') || '';
  const [search, setSearch] = useState(q);
  const [skillSearch, setSkillSearch] = useState(skill);
  const sentinelRef = useRef(null);

  const query = useInfiniteQuery({
    queryKey: ['teams', 'feed', q, skill, mode],
    queryFn: ({ pageParam, signal }) => getTeamFeed({ cursor: pageParam, q, skill, mode, signal }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      setParams((previous) => {
        const next = new URLSearchParams(previous);
        if (search.trim()) next.set('q', search.trim()); else next.delete('q');
        if (skillSearch.trim()) next.set('skill', skillSearch.trim()); else next.delete('skill');
        return next;
      }, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, skillSearch, setParams]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !query.hasNextPage || query.isFetchingNextPage) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) query.fetchNextPage();
    }, { rootMargin: '300px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [query]);

  const items = useMemo(() => {
    const seen = new Set();
    return (query.data?.pages || []).flatMap((page) => page.items).filter((item) => {
      if (seen.has(item._id)) return false;
      seen.add(item._id);
      return true;
    });
  }, [query.data]);

  return (
    <PageContainer>
      <PageHeader
        title="Teams"
        subtitle="Hackathon team search"
        createTo="/create/team"
      />

      <div className="mt-4 space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <SearchBar
            id="teams-search"
            label="Search hackathons"
            value={search}
            onChange={setSearch}
            placeholder="Search hackathon"
          />
          <SearchBar
            id="teams-skill-search"
            label="Filter by skill"
            value={skillSearch}
            onChange={setSkillSearch}
            placeholder="Filter by skill"
          />
        </div>
        <CategorySelect
          ariaLabel="Team mode"
          value={mode}
          onChange={(value) => {
            setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (value) next.set('mode', value); else next.delete('mode');
              return next;
            }, { replace: true });
          }}
          placeholder="Any mode"
          options={MODE_OPTIONS}
        />
      </div>

      <div className="mt-5">
        {query.isPending ? (
          <CardGrid>
            {[0, 1, 2, 3].map((n) => (
              <li
                key={n}
                className="h-72 overflow-hidden rounded-[28px] border border-neutral-200 bg-white"
              >
                <div className="skeleton h-full w-full motion-safe:animate-shimmer" />
              </li>
            ))}
          </CardGrid>
        ) : null}
        {query.isError ? (
          <div
            role="alert"
            className="rounded-[32px] border border-red-500/25 bg-white px-6 py-10 text-center backdrop-blur-xl"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
              <RefreshCw size={22} aria-hidden="true" />
            </span>
            <p className="mt-4 text-sm font-semibold text-neutral-700">{query.error.message}</p>
            <button
              type="button"
              onClick={() => query.refetch()}
              className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-5 text-xs font-bold uppercase tracking-[0.12em] text-white shadow-[0_8px_24px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
            >
              <RefreshCw size={14} aria-hidden="true" />
              Retry
            </button>
          </div>
        ) : null}
        {!query.isPending && !query.isError && items.length === 0 ? (
          <div className="rounded-[32px] border border-neutral-200 bg-white  px-6 py-12 text-center shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-600/35 bg-accent-600/15 text-accent-800 shadow-[0_0_30px_rgb(var(--accent-600-rgb)/0.28)]">
              <Inbox size={28} aria-hidden="true" />
            </span>
            <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">
              No team posts yet
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
              Looking for teammates? Post your hackathon idea and find your squad.
            </p>
            <Link
              to="/create/team"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-6 text-sm font-bold text-white shadow-[0_8px_28px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
            >
              Create a team post
            </Link>
          </div>
        ) : null}
        {items.length > 0 ? (
          <CardGrid>
            {items.map((team, index) => (
              <m.li
                key={team._id}
                {...cardReveal}
                transition={cardRevealTransition(index)}
                className="flex h-full"
              >
                <Link
                  to={`/teams/${team._id}`}
                  state={{ from: '/teams' }}
                  className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
                >
                  <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden bg-neutral-50">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0  transition-transform duration-700 ease-out group-hover:scale-110"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -left-8 top-3 h-24 w-24 rounded-full bg-accent-600/35 blur-3xl"
                    />
                    <span className="relative flex h-16 w-16 items-center justify-center rounded-[20px] border border-neutral-300 bg-neutral-100 text-accent-700 shadow-[0_0_34px_rgb(var(--accent-600-rgb)/0.4)] backdrop-blur-xl transition-transform duration-500 group-hover:scale-110">
                      <Users size={30} strokeWidth={1.8} aria-hidden="true" />
                    </span>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent"
                    />
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
                      {team.mode}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <h2 className="truncate text-base font-bold leading-snug tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-800">
                      {team.hackathonName}
                    </h2>
                    <time
                      dateTime={team.eventDate}
                      className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500"
                    >
                      <CalendarDays size={13} aria-hidden="true" className="text-accent-800" />
                      {team.eventDate}
                    </time>

                    {team.skillsNeeded?.length ? (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {team.skillsNeeded.map((skillName) => (
                          <li
                            key={skillName}
                            className="rounded-full border border-accent-600/25 bg-accent-600/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-accent-800"
                          >
                            {skillName}
                          </li>
                        ))}
                      </ul>
                    ) : null}

                    <p className="mt-3 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-neutral-500">
                      {team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}
                    </p>
                    <p className="mt-1.5 truncate text-[11px] text-neutral-500">
                      {[team.owner?.name, team.owner?.department, team.owner?.year ? `Year ${team.owner.year}` : null]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>

                    <div className="mt-auto pt-4">
                      <span className="flex h-11 w-full items-center justify-center rounded-full border border-accent-600/25 bg-accent-600/10 text-xs font-bold uppercase tracking-[0.14em] text-accent-800 transition-all duration-300 group-hover:border-transparent group-hover:bg-accent-700 group-hover:text-white group-hover:shadow-[0_0_28px_rgb(var(--accent-600-rgb)/0.35)]">
                        View details
                      </span>
                    </div>
                  </div>
                </Link>
              </m.li>
            ))}
          </CardGrid>
        ) : null}
        {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
      </div>
    </PageContainer>
  );
}

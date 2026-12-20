import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import {
  CardGrid,
  CategorySelect,
  PageContainer,
  PageHeader,
  SearchBar,
} from '../components/feed/FeedLayout';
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
              <li key={n} className="skeleton h-64 rounded-2xl" />
            ))}
          </CardGrid>
        ) : null}
        {query.isError ? (
          <p role="alert" className="rounded-2xl border border-danger/30 bg-surface p-5 text-danger">
            {query.error.message}
          </p>
        ) : null}
        {!query.isPending && items.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center text-neutral-950">
            No team posts yet.
          </div>
        ) : null}
        {items.length > 0 ? (
          <CardGrid>
            {items.map((team) => (
              <li key={team._id} className="flex">
                <Link
                  to={`/teams/${team._id}`}
                  state={{ from: '/teams' }}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white p-3 text-neutral-950 shadow-lg transition-colors duration-200 hover:border-[#8430f5]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-bold leading-snug text-neutral-950">
                        {team.hackathonName}
                      </h2>
                      <time dateTime={team.eventDate} className="mt-0.5 block text-xs text-neutral-500">
                        {team.eventDate}
                      </time>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-600/10 text-accent-700">
                      <Users size={16} aria-hidden="true" />
                    </span>
                  </div>

                  {team.skillsNeeded?.length ? (
                    <ul className="mt-2.5 flex flex-wrap gap-1.5">
                      {team.skillsNeeded.map((skillName) => (
                        <li
                          key={skillName}
                          className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] text-neutral-700"
                        >
                          {skillName}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <p className="mt-2.5 text-xs text-neutral-600">
                    {team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}
                  </p>
                  <p className="mt-1 truncate text-[11px] text-neutral-500">
                    {[team.owner?.name, team.owner?.department, team.owner?.year ? `Year ${team.owner.year}` : null]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>

                  <div className="mt-auto pt-3">
                    <span className="flex h-9 w-full items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-xs font-semibold text-[#5b21b6] transition-colors duration-150 group-hover:border-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white">
                      View details
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </CardGrid>
        ) : null}
        {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
      </div>
    </PageContainer>
  );
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Plus, Search, Users } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import { getTeamFeed } from '../lib/simpleFeaturesApi';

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
    <section className="mx-auto w-full max-w-2xl">
      <div className="flex items-start justify-between gap-3">
        <SectionHeading as="h1" title="Teams" subtitle="Hackathon team search" />
        <Link to="/create/team" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent-600 px-4 text-sm font-semibold text-white"><Plus size={18} />New post</Link>
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <label className="relative"><Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" /><input aria-label="Search hackathons" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search hackathon" className="h-11 w-full rounded-full border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-950 [color-scheme:light]" /></label>
        <input aria-label="Filter by skill" value={skillSearch} onChange={(event) => setSkillSearch(event.target.value)} placeholder="Filter by skill" className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]" />
        <select
          aria-label="Team mode"
          value={mode}
          onChange={(event) => {
            const value = event.target.value;
            setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (value) next.set('mode', value); else next.delete('mode');
              return next;
            }, { replace: true });
          }}
          className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]"
        >
          <option value="">Any mode</option>
          <option value="ONLINE">Online</option>
          <option value="OFFLINE">Offline</option>
          <option value="HYBRID">Hybrid</option>
        </select>
      </div>
      {query.isPending ? <div className="mt-6 h-44 animate-pulse rounded-3xl bg-surface-2" /> : null}
      {query.isError ? <p role="alert" className="mt-6 rounded-2xl border border-danger/30 bg-surface p-5 text-danger">{query.error.message}</p> : null}
      {!query.isPending && items.length === 0 ? <div className="mt-6 rounded-3xl bg-white p-8 text-center text-neutral-950">No team posts yet.</div> : null}
      <ul className="mt-6 space-y-4">
        {items.map((team) => (
          <li key={team._id}><Link to={`/teams/${team._id}`} className="block rounded-3xl border border-neutral-200 bg-white p-5 text-neutral-950 shadow-lg">
            <div className="flex items-start justify-between gap-3"><div><h2 className="text-lg font-bold">{team.hackathonName}</h2><time dateTime={team.eventDate} className="mt-1 block text-sm text-neutral-600">{team.eventDate}</time></div><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600/10 text-accent-700"><Users size={18} /></span></div>
            <ul className="mt-4 flex flex-wrap gap-2">{team.skillsNeeded?.map((skillName) => <li key={skillName} className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs">{skillName}</li>)}</ul>
            <p className="mt-4 text-sm text-neutral-700">{team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}</p>
            <p className="mt-3 text-xs text-neutral-600">{team.owner?.name} · {team.owner?.department} · Year {team.owner?.year}</p>
          </Link></li>
        ))}
      </ul>
      {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
    </section>
  );
}

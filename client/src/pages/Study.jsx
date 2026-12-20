import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import PostCard from '../components/feed/PostCard';
import { getFeedPage } from '../lib/postsApi';

const STUDY_CATEGORIES = [
  ['ASSIGNMENT', 'Assignment'],
  ['BOOKS', 'Books'],
  ['PYQ', 'PYQ'],
  ['DRAFTER', 'Drafter'],
  ['OTHER', 'Other'],
];

export default function Study() {
  const [params, setParams] = useSearchParams();
  const type = params.get('type') || '';
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  const sentinelRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setParams((previous) => {
        const next = new URLSearchParams(previous);
        if (search.trim()) next.set('q', search.trim()); else next.delete('q');
        return next;
      }, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [search, setParams]);

  const query = useInfiniteQuery({
    queryKey: ['posts', 'feed', 'study', type, category, q],
    queryFn: ({ pageParam, signal }) => getFeedPage({ cursor: pageParam, signal, type, category, section: 'STUDY', q }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !query.hasNextPage || query.isFetchingNextPage) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) query.fetchNextPage();
    }, { rootMargin: '400px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [query]);

  const items = useMemo(() => {
    const seen = new Map();
    for (const page of query.data?.pages || []) for (const post of page.items) if (!seen.has(post._id)) seen.set(post._id, post);
    return Array.from(seen.values());
  }, [query.data]);

  const setType = (value) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set('type', value); else next.delete('type');
      next.delete('category');
      return next;
    }, { replace: true });
  };

  const setCategory = (value) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set('category', value); else next.delete('category');
      return next;
    }, { replace: true });
  };

  const clearFilters = () => { setSearch(''); setParams(new URLSearchParams(), { replace: true }); };
  const hasFilters = Boolean(type || category || q);

  return (
    <section className="mx-auto w-full max-w-6xl">
      <div className="flex items-start justify-between gap-4">
        <SectionHeading as="h1" title="Study material" subtitle="Assignments, books and PYQs" />
        <Link to="/create?section=STUDY" className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white md:inline-flex"><Plus size={18} />New post</Link>
      </div>
      <div className="mt-6 space-y-4">
        <div className="relative">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search study material" placeholder="Search title or subject" className="h-11 w-full rounded-full border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-950 [color-scheme:light]" />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-slim">
          {[['', 'ALL'], ['SELL', 'SELL'], ['REQUEST', 'REQUEST'], ['FREE_ONLY', 'FREE ONLY']].map(([value, label]) => {
            const active = value === '' ? !type : type === value;
            return <button key={value || 'all'} type="button" aria-pressed={active} onClick={() => setType(value)} className={`h-11 shrink-0 rounded-full px-4 text-xs font-semibold uppercase ${active ? 'bg-accent-600 text-white' : 'border border-line bg-surface text-ink-dim'}`}>{label}</button>;
          })}
        </div>
        <select aria-label="Study category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light] sm:max-w-xs">
          <option value="">All categories</option>
          {STUDY_CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {hasFilters ? <button type="button" onClick={clearFilters} className="h-11 rounded-full border border-line bg-surface-2 px-5 text-xs font-semibold uppercase text-ink">Clear filters</button> : null}
      </div>
      {query.isPending ? <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{[0,1,2].map((n) => <div key={n} className="skeleton h-96 rounded-3xl" />)}</div> : null}
      {query.isError ? <p role="alert" className="mt-6 rounded-2xl border border-danger/30 bg-surface p-5 text-danger">{query.error.message}</p> : null}
      {!query.isPending && items.length === 0 ? <div className="mt-6 rounded-3xl bg-white p-8 text-center text-neutral-950">No study posts found.</div> : null}
      {items.length > 0 ? <><ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">{items.map((post) => <PostCard key={post._id} post={post} />)}</ul>{query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}</> : null}
    </section>
  );
}

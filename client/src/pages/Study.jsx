import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Inbox, RefreshCw } from 'lucide-react';
import {
  CardGrid,
  CategorySelect,
  FilterPills,
  PageContainer,
  PageHeader,
  SearchBar,
} from '../components/feed/FeedLayout';
import PostCard from '../components/feed/PostCard';
import { getFeedPage } from '../lib/postsApi';

const TYPE_OPTIONS = [
  { value: '', label: 'ALL' },
  { value: 'SELL', label: 'SELL' },
  { value: 'REQUEST', label: 'REQUEST' },
  { value: 'FREE_ONLY', label: 'FREE ONLY' },
];

const STUDY_CATEGORIES = [
  { value: '', label: 'All categories' },
  { value: 'ASSIGNMENT', label: 'Assignment' },
  { value: 'BOOKS', label: 'Books' },
  { value: 'PYQ', label: 'PYQ' },
  { value: 'DRAFTER', label: 'Drafter' },
  { value: 'OTHER', label: 'Other' },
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
    queryFn: ({ pageParam, signal }) => getFeedPage({ cursor: pageParam, signal, type: type === 'FREE_ONLY' ? '' : type, free: type === 'FREE_ONLY', category, section: 'STUDY', q }),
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
    <PageContainer>
      <PageHeader
        title="Study material"
        subtitle="Assignments, books and PYQs"
        createTo="/create?section=STUDY"
      />
      <div className="mt-4 space-y-3">
        <SearchBar
          id="study-search"
          label="Search study material"
          value={search}
          onChange={setSearch}
          placeholder="Search title or subject"
        />
        <FilterPills
          ariaLabel="Content type"
          options={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />
        <CategorySelect
          ariaLabel="Study category"
          value={category}
          onChange={setCategory}
          placeholder="All categories"
          options={STUDY_CATEGORIES}
        />
        {hasFilters ? (
          <button
            type="button"
            onClick={clearFilters}
            className="h-9 rounded-full border border-neutral-200 bg-neutral-50 px-4 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-600 transition-colors duration-200 hover:border-accent-600/50 hover:bg-accent-600/10 hover:text-neutral-950 active:scale-95"
          >
            Clear filters
          </button>
        ) : null}
      </div>
      <div className="mt-5">
        {query.isPending ? (
          <CardGrid>
            {[0, 1, 2, 3].map((n) => (
              <li
                key={n}
                className="h-80 overflow-hidden rounded-[28px] border border-neutral-200 bg-white"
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
              No study posts found
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
              Try a different search or list your books, notes or PYQs.
            </p>
          </div>
        ) : null}
        {items.length > 0 ? (
          <>
            <CardGrid>
              {items.map((post, index) => (
                <PostCard key={post._id} post={post} index={index} />
              ))}
            </CardGrid>
            {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
          </>
        ) : null}
      </div>
    </PageContainer>
  );
}

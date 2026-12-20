import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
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
            className="h-[30px] rounded-full border border-line bg-surface-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-ink"
          >
            Clear filters
          </button>
        ) : null}
      </div>
      <div className="mt-5">
        {query.isPending ? (
          <CardGrid>
            {[0, 1, 2, 3].map((n) => (
              <li key={n} className="skeleton h-80 rounded-2xl" />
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
            No study posts found.
          </div>
        ) : null}
        {items.length > 0 ? (
          <>
            <CardGrid>
              {items.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </CardGrid>
            {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
          </>
        ) : null}
      </div>
    </PageContainer>
  );
}

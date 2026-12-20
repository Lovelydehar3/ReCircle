import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { LoaderCircle, Plus } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import PostCard from '../components/feed/PostCard';
import FeedFilters from '../components/feed/FeedFilters';
import FeedSkeleton from '../components/feed/FeedSkeleton';
import {
  EmptyState,
  EndOfFeed,
  ErrorState,
  FilteredEmptyState,
  PaginationError,
  WakingNotice,
} from '../components/feed/FeedStates';
import { useToast } from '../hooks/useToast';
import { getUnifiedFeed } from '../lib/simpleFeaturesApi';
import LostFoundCard from '../components/feed/LostFoundCard';
import TeamCard from '../components/feed/TeamCard';

const WAKING_DELAY_MS = 3000;

// True once `active` has stayed true for `delay` ms; resets when it turns false.
function useDelayedFlag(active, delay) {
  const [flag, setFlag] = useState(false);
  useEffect(() => {
    if (!active) return undefined;
    const timer = setTimeout(() => setFlag(true), delay);
    return () => {
      clearTimeout(timer);
      setFlag(false);
    };
  }, [active, delay]);
  return flag;
}

export default function Home() {
  const toast = useToast();
  const sentinelRef = useRef(null);
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => {
    const category = searchParams.get('category') || '';
    const freeOnly = searchParams.get('free') === 'true';
    const resolvedType = freeOnly && !searchParams.get('type') ? 'FREE_ONLY' : (searchParams.get('type') || '');
    const skill = searchParams.get('skill') || '';
    const mode = searchParams.get('mode') || '';
    const q = searchParams.get('q') || '';
    return { type: resolvedType, category, freeOnly, skill, mode, q };
  }, [searchParams]);

  const { type, category, skill, mode, q } = filters;
  const hasActiveFilters = Boolean(type || category || skill || mode || q);
  const [searchInput, setSearchInput] = useState(q);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchInput(q);
  }, [q]);

  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed === q) return undefined;
    const timer = setTimeout(() => {
      setSearchInput(trimmed);
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        if (trimmed) next.set('q', trimmed);
        else next.delete('q');
        return next;
      }, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, q, setSearchParams]);

  const commitSearch = () => {
    const trimmed = searchInput.trim();
    setSearchInput(trimmed);
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (trimmed) next.set('q', trimmed);
      else next.delete('q');
      return next;
    }, { replace: true });
  };

  const updateParam = (key, value) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  };

  const setType = (value) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set('type', value); else next.delete('type');
      next.delete('category');
      next.delete('skill');
      next.delete('mode');
      next.delete('free');
      return next;
    }, { replace: true });
  };
  const setCategory = (value) => updateParam('category', value);
  const clearFilters = () => {
    setSearchInput('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const {
    data,
    error,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['feed', 'unified', filters],
    queryFn: ({ pageParam, signal }) =>
      getUnifiedFeed({
        cursor: pageParam,
        signal,
        type,
        category,
        skill,
        mode,
        q,
      }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  // Defensive de-dupe by _id across pages.
  const items = useMemo(() => {
    const seen = new Map();
    for (const page of data?.pages ?? []) {
      for (const post of page.items) {
        if (!seen.has(post._id)) seen.set(post._id, post);
      }
    }
    return Array.from(seen.values());
  }, [data]);

  const isWaking = useDelayedFlag(isPending && !isError, WAKING_DELAY_MS);

  useEffect(() => {
    if (error) toast.error(error.message || 'Could not load the feed.');
    // Toast only when a new error arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  // Load the next page when the sentinel scrolls near the viewport.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchNextPage();
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, items.length]);

  const showFullError = isError && !data;
  const showEmpty = !isPending && !showFullError && items.length === 0;
  const showFilteredEmpty = hasActiveFilters && showEmpty;

  return (
    <section aria-labelledby="feed-heading" className="mx-auto w-full max-w-2xl">
      <div className="flex items-start justify-between gap-4">
        <SectionHeading
          as="h1"
          id="feed-heading"
          title="Latest posts"
          subtitle="Campus device exchange"
        />
        <Link
          to="/create"
          className="hidden h-11 shrink-0 items-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700 md:inline-flex"
        >
          <Plus size={18} aria-hidden="true" />
          New post
        </Link>
      </div>

      <FeedFilters
        type={type}
        category={category}
        skill={skill}
        mode={mode}
        search={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={commitSearch}
        onTypeChange={setType}
        onCategoryChange={setCategory}
        onSkillChange={(value) => updateParam('skill', value)}
        onModeChange={(value) => updateParam('mode', value)}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      <div className="mt-6" aria-busy={isFetching}>
        {isPending ? (
          <>
            {isWaking ? <WakingNotice /> : null}
            <span className="sr-only" role="status">
              Loading posts
            </span>
            <FeedSkeleton />
          </>
        ) : null}

        {showFullError ? (
          <ErrorState message={error?.message} onRetry={() => refetch()} retrying={isFetching} />
        ) : null}

        {showFilteredEmpty ? <FilteredEmptyState onClearFilters={clearFilters} /> : null}
        {showEmpty ? <EmptyState /> : null}

        {items.length > 0 ? (
          <>
            <ul className="space-y-6">
              {items.map((item) => {
                if (item.kind === 'LOST_FOUND') return <LostFoundCard key={`lost:${item._id}`} post={item} />;
                if (item.kind === 'TEAM') return <TeamCard key={`team:${item._id}`} team={item} />;
                return <PostCard key={`post:${item._id}`} post={item} />;
              })}
            </ul>

            {isFetchNextPageError ? (
              <div className="mt-4">
                <PaginationError onRetry={() => fetchNextPage()} retrying={isFetchingNextPage} />
              </div>
            ) : null}

            {isFetchingNextPage ? (
              <p role="status" className="flex items-center justify-center gap-2 py-6 text-sm text-ink-dim">
                <LoaderCircle size={18} aria-hidden="true" className="animate-spin text-accent-400" />
                Loading more…
              </p>
            ) : null}

            {hasNextPage ? <div ref={sentinelRef} aria-hidden="true" className="h-px" /> : <EndOfFeed />}
          </>
        ) : null}
      </div>
    </section>
  );
}

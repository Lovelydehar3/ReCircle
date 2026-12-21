import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { CalendarDays, Inbox, MapPin, RefreshCw, Search } from 'lucide-react';
import {
  CardGrid,
  CategorySelect,
  FilterPills,
  PageContainer,
  PageHeader,
  SearchBar,
} from '../components/feed/FeedLayout';
import { cardReveal, cardRevealTransition } from '../lib/motion';
import { getLostFoundFeed } from '../lib/simpleFeaturesApi';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';

const KIND_OPTIONS = [
  { value: '', label: 'ALL' },
  { value: 'LOST', label: 'LOST' },
  { value: 'FOUND', label: 'FOUND' },
];

function LostFoundArt() {
  return (
    <div
      className="flex h-full w-full items-center justify-center "
      aria-hidden="true"
    >
      <span className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-neutral-300 bg-neutral-100 text-accent-700 shadow-[0_0_32px_rgb(var(--accent-600-rgb)/0.35)] backdrop-blur-xl">
        <Search size={28} strokeWidth={1.8} />
      </span>
    </div>
  );
}

export default function LostFoundFeed() {
  const [params, setParams] = useSearchParams();
  const kind = params.get('kind') || '';
  const category = params.get('category') || '';
  const q = params.get('q') || '';
  const [search, setSearch] = useState(q);
  const sentinelRef = useRef(null);

  const query = useInfiniteQuery({
    queryKey: ['lost-found', 'feed', kind, category, q],
    queryFn: ({ pageParam, signal }) => getLostFoundFeed({ cursor: pageParam, kind, category, q, signal }),
    initialPageParam: null,
    getNextPageParam: (last) => last.nextCursor || undefined,
  });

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

  const setKind = (value) => {
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set('kind', value); else next.delete('kind');
      return next;
    }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Lost & Found"
        subtitle="Campus lost items"
        createTo="/create/lost-found"
      />

      <div className="mt-4 space-y-3">
        <SearchBar
          id="lost-found-search"
          label="Search Lost & Found"
          value={search}
          onChange={setSearch}
          placeholder="Search item or place"
        />
        <FilterPills
          ariaLabel="Item status"
          options={KIND_OPTIONS}
          value={kind}
          onChange={setKind}
        />
        <CategorySelect
          ariaLabel="Lost & Found category"
          value={category}
          onChange={(value) => {
            setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (value) next.set('category', value); else next.delete('category');
              return next;
            }, { replace: true });
          }}
          placeholder="All categories"
          options={[{ value: '', label: 'All categories' }, ...LOST_FOUND_CATEGORIES]}
        />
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
              No Lost &amp; Found posts yet
            </h2>
            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
              Lost something on campus or found an item? Post it here.
            </p>
            <Link
              to="/create/lost-found"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-6 text-sm font-bold text-white shadow-[0_8px_28px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
            >
              Create a post
            </Link>
          </div>
        ) : null}

        {items.length > 0 ? (
          <CardGrid>
            {items.map((post, index) => (
              <m.li
                key={post._id}
                {...cardReveal}
                transition={cardRevealTransition(index)}
                className="flex h-full"
              >
                <Link
                  to={`/lost-found/${post._id}`}
                  state={{ from: '/lost-found' }}
                  className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
                >
                  <div className="relative aspect-video overflow-hidden bg-neutral-50">
                    {post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                          event.currentTarget.nextElementSibling?.removeAttribute('hidden');
                        }}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                        alt={post.itemName}
                      />
                    ) : null}
                    <div hidden={Boolean(post.imageUrl)} className="absolute inset-0">
                      <LostFoundArt />
                    </div>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/20 to-transparent"
                    />
                    <span
                      className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-md ${
                        post.kind === 'LOST'
                          ? 'border border-accent-600/25 bg-accent-600/10 text-accent-800'
                          : 'border-accent-400/40 bg-accent-600/80 text-white shadow-[0_0_20px_rgb(var(--accent-600-rgb)/0.4)]'
                      }`}
                    >
                      {post.kind}
                    </span>
                    <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-md">
                      {post.category?.replace('_', ' ') || 'Other'}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5 md:p-6">
                    <h2 className="truncate text-base font-bold leading-snug tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-800">
                      {post.itemName}
                    </h2>
                    <div className="mt-2.5 space-y-1.5 text-xs text-neutral-600">
                      <p className="flex items-center gap-1.5 truncate">
                        <MapPin size={13} aria-hidden="true" className="shrink-0 text-accent-800" />
                        <span className="truncate">{post.place}</span>
                      </p>
                      <p className="flex items-center gap-1.5 truncate">
                        <CalendarDays size={13} aria-hidden="true" className="shrink-0 text-accent-800" />
                        <time dateTime={post.eventDate} className="truncate">
                          {post.eventDate}
                        </time>
                      </p>
                    </div>
                    <p className="mt-2.5 truncate text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">
                      {[post.owner?.name, post.owner?.department, post.owner?.year ? `Year ${post.owner.year}` : null]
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

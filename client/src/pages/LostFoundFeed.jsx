import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import {
  CardGrid,
  CategorySelect,
  FilterPills,
  PageContainer,
  PageHeader,
  SearchBar,
} from '../components/feed/FeedLayout';
import { getLostFoundFeed } from '../lib/simpleFeaturesApi';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';

const KIND_OPTIONS = [
  { value: '', label: 'ALL' },
  { value: 'LOST', label: 'LOST' },
  { value: 'FOUND', label: 'FOUND' },
];

function LostFoundArt() {
  return (
    <div className="flex h-40 w-full items-center justify-center bg-accent-600/10" aria-hidden="true">
      <Search size={36} className="text-accent-400" />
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
            No Lost & Found posts yet.
          </div>
        ) : null}

        {items.length > 0 ? (
          <CardGrid>
            {items.map((post) => (
              <li key={post._id} className="flex">
                <Link
                  to={`/lost-found/${post._id}`}
                  state={{ from: '/lost-found' }}
                  className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-lg transition-colors duration-200 hover:border-[#8430f5]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
                >
                  {post.imageUrl ? (
                    <img
                      src={post.imageUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                        event.currentTarget.nextElementSibling?.removeAttribute('hidden');
                      }}
                      className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      alt={post.itemName}
                    />
                  ) : null}
                  <div hidden={Boolean(post.imageUrl)}>
                    <LostFoundArt />
                  </div>
                  <div className="flex flex-1 flex-col p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                          post.kind === 'LOST'
                            ? 'border border-accent-500 text-accent-700'
                            : 'bg-accent-600 text-white'
                        }`}
                      >
                        {post.kind}
                      </span>
                      <time className="text-[11px] text-neutral-500" dateTime={post.eventDate}>
                        {post.eventDate}
                      </time>
                    </div>
                    <h2 className="mt-2 truncate text-[15px] font-bold leading-snug text-neutral-950">
                      {post.itemName}
                    </h2>
                    <div className="mt-1.5 space-y-1 text-xs text-neutral-600">
                      <p className="truncate">{post.place}</p>
                      <p className="truncate text-[11px] text-neutral-500">
                        {[post.owner?.name, post.owner?.department, post.owner?.year ? `Year ${post.owner.year}` : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    </div>
                    <div className="mt-auto pt-3">
                      <span className="flex h-9 w-full items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-xs font-semibold text-[#5b21b6] transition-colors duration-150 group-hover:border-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white">
                        View details
                      </span>
                    </div>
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

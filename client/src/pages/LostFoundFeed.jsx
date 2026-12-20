import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Plus, Search } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import { getLostFoundFeed } from '../lib/simpleFeaturesApi';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';

function LostFoundArt() {
  return (
    <div className="flex aspect-[16/8] items-center justify-center bg-accent-600/10" aria-hidden="true">
      <Search size={42} className="text-accent-400" />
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
    <section className="mx-auto w-full max-w-2xl">
      <div className="flex items-start justify-between gap-3">
        <SectionHeading as="h1" title="Lost & Found" subtitle="Campus lost items" />
        <Link to="/create/lost-found" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-accent-600 px-4 text-sm font-semibold text-white">
          <Plus size={18} /> New post
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search Lost & Found" placeholder="Search item or place" className="h-11 w-full rounded-full border border-neutral-300 bg-white pl-10 pr-4 text-sm text-neutral-950 [color-scheme:light]" />
        </div>
        <div className="flex gap-2 overflow-x-auto scrollbar-slim">
          {[['', 'All'], ['LOST', 'Lost'], ['FOUND', 'Found']].map(([value, label]) => (
            <button key={value || 'all'} type="button" onClick={() => setKind(value)} className={`h-11 shrink-0 rounded-full border px-4 text-xs font-semibold uppercase tracking-[0.14em] ${kind === value ? 'border-accent-600 bg-accent-600 text-white' : 'border-line bg-surface text-ink-dim'}`}>
              {label}
            </button>
          ))}
        </div>
        <select
          aria-label="Lost & Found category"
          value={category}
          onChange={(event) => {
            const value = event.target.value;
            setParams((previous) => {
              const next = new URLSearchParams(previous);
              if (value) next.set('category', value); else next.delete('category');
              return next;
            }, { replace: true });
          }}
          className="h-11 w-full rounded-full border border-neutral-300 bg-white px-4 text-sm text-neutral-950 [color-scheme:light]"
        >
          <option value="">All categories</option>
          {LOST_FOUND_CATEGORIES.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>

      {query.isPending ? <div className="mt-6 h-48 animate-pulse rounded-3xl bg-surface-2" /> : null}
      {query.isError ? <p role="alert" className="mt-6 rounded-2xl border border-danger/30 bg-surface p-5 text-danger">{query.error.message}</p> : null}
      {!query.isPending && items.length === 0 ? <div className="mt-6 rounded-3xl bg-white p-8 text-center text-neutral-950">No Lost & Found posts yet.</div> : null}

      <ul className="mt-6 space-y-4">
        {items.map((post) => (
          <li key={post._id}>
            <Link to={`/lost-found/${post._id}`} state={{ from: '/lost-found' }} className="block overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-lg">
              {post.imageUrl ? (
                <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={(event) => { event.currentTarget.style.display = 'none'; event.currentTarget.nextElementSibling?.removeAttribute('hidden'); }} className="aspect-[16/8] w-full object-cover" alt={post.itemName} />
              ) : null}
              <div hidden={Boolean(post.imageUrl)}><LostFoundArt /></div>
              <div className="p-4 sm:p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${post.kind === 'LOST' ? 'border border-accent-500 text-accent-700' : 'bg-accent-600 text-white'}`}>{post.kind}</span>
                  <time className="text-xs text-neutral-500" dateTime={post.eventDate}>{post.eventDate}</time>
                </div>
                <h2 className="mt-3 text-lg font-bold">{post.itemName}</h2>
                <p className="mt-1 text-sm text-neutral-600">{post.place}</p>
                <p className="mt-3 text-xs text-neutral-600">{post.owner?.name} · {post.owner?.department} · Year {post.owner?.year}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
      {query.hasNextPage ? <div ref={sentinelRef} className="h-px" /> : null}
    </section>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Check, HandHeart, Inbox, Plus, Tag } from 'lucide-react';
import { EndOfFeed } from '../feed/FeedStates';
import { useToast } from '../../hooks/useToast';
import { CATEGORIES } from '../../lib/constants';
import { formatINR, getPriceDisplay, relativeTime } from '../../lib/postFormat';
import { getMyPosts } from '../../lib/postsApi';
import {
  EmptyList,
  ListError,
  ListSkeleton,
  LoadingMore,
  PaginationError,
} from './ListStates';

const PRICE_TONES = {
  free: 'text-emerald-600',
  price: 'text-neutral-950',
  budget: 'text-[#7c3aed]',
  open: 'text-[#7c3aed]',
};

const categoryLabels = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

function MyPostCard({ post }) {
  const isRequest = post.type === 'REQUEST';
  const isDone = post.status === 'DONE';
  const activePrice = isDone ? null : getPriceDisplay(post);
  const priceText = isDone ? formatINR(post.finalPrice ?? post.price) : activePrice.text;
  const priceTone = isDone ? PRICE_TONES.price : PRICE_TONES[activePrice.tone] || PRICE_TONES.price;
  const when = isDone && post.doneAt ? post.doneAt : post.createdAt;
  const meta = [categoryLabels[post.category] || post.category];
  if (isDone && post.counterparty?.name) {
    meta.push(`Dealt with ${post.counterparty.name}`);
  }

  return (
    <li>
      <Link
        to={`/post/${post._id}`}
        state={{ from: '/dashboard' }}
        className="block rounded-3xl border border-neutral-200 bg-white p-4 text-neutral-950 shadow-lg shadow-black/30 transition-colors duration-200 hover:border-[#8430f5]/50 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-700">
            {isRequest ? (
              <HandHeart size={12} aria-hidden="true" />
            ) : (
              <Tag size={12} aria-hidden="true" />
            )}
            {isRequest ? 'Request' : 'Sell'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
              isDone
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-[#8430f5]/25 bg-[#8430f5]/10 text-[#7c3aed]'
            }`}
          >
            {isDone ? <Check size={12} aria-hidden="true" /> : null}
            {isDone ? 'Done' : 'Active'}
          </span>
          <time dateTime={when} className="ml-auto text-xs text-neutral-500">
            {relativeTime(when)}
          </time>
        </div>

        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="break-words text-base font-bold leading-snug text-neutral-950">{post.title}</h3>
            <p className="mt-1 break-words text-xs text-neutral-600">{meta.join(' · ')}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              {isDone ? 'Final' : 'Price'}
            </p>
            <p className={`mt-0.5 text-lg font-extrabold tracking-tight ${priceTone}`}>
              {priceText}
            </p>
          </div>
        </div>
      </Link>
    </li>
  );
}

export default function MyPostsList() {
  const toast = useToast();
  const sentinelRef = useRef(null);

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
    queryKey: ['posts', 'mine'],
    queryFn: ({ pageParam, signal }) => getMyPosts({ cursor: pageParam, signal }),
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

  useEffect(() => {
    if (error) toast.error(error.message || 'Could not load your posts.');
    // Toast only when a new error arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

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

  return (
    <div aria-busy={isFetching}>
      {isPending ? (
        <>
          <span className="sr-only" role="status">
            Loading your posts
          </span>
          <ListSkeleton />
        </>
      ) : null}

      {showFullError ? (
        <ListError
          title="Couldn't load your posts"
          message={error?.message}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : null}

      {showEmpty ? (
        <EmptyList
          icon={Inbox}
          title="No posts yet"
          message="List a device you no longer need, or ask for something you are looking for."
          ctaTo="/create"
          ctaLabel="Create your first post"
          ctaIcon={Plus}
        />
      ) : null}

      {items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {items.map((post) => (
              <MyPostCard key={post._id} post={post} />
            ))}
          </ul>

          {isFetchNextPageError ? (
            <div className="mt-4">
              <PaginationError
                message="Couldn't load more posts."
                onRetry={() => fetchNextPage()}
                retrying={isFetchingNextPage}
              />
            </div>
          ) : null}

          {isFetchingNextPage ? <LoadingMore label="Loading more posts…" /> : null}

          {hasNextPage ? (
            <div ref={sentinelRef} aria-hidden="true" className="h-px" />
          ) : (
            <EndOfFeed />
          )}
        </>
      ) : null}
    </div>
  );
}

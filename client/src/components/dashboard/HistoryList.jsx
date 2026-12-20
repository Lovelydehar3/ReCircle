import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Check, HandHeart, Plus, Search, ShoppingBag, Tag } from 'lucide-react';
import { EndOfFeed } from '../feed/FeedStates';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { CATEGORIES } from '../../lib/constants';
import { formatINR, relativeTime } from '../../lib/postFormat';
import { getHistory } from '../../lib/postsApi';
import {
  EmptyList,
  ListError,
  ListSkeleton,
  LoadingMore,
  PaginationError,
} from './ListStates';

const categoryLabels = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

const EMPTY_COPY = {
  bought: {
    icon: ShoppingBag,
    title: 'Nothing bought yet',
    message: 'Done deals where you are the buyer show up here.',
    ctaTo: '/home',
    ctaLabel: 'Browse the feed',
    ctaIcon: Search,
  },
  sold: {
    icon: Tag,
    title: 'Nothing sold yet',
    message: 'Your done SELL posts and requests you fulfilled show up here.',
    ctaTo: '/create',
    ctaLabel: 'Create a post',
    ctaIcon: Plus,
  },
  fulfilled: {
    icon: HandHeart,
    title: 'No fulfilled requests yet',
    message: 'Requests you gave an item for and that were marked done show up here.',
    ctaTo: '/home',
    ctaLabel: 'Browse the feed',
    ctaIcon: Search,
  },
};

function HistoryCard({ post, currentUserId }) {
  const isRequest = post.type === 'REQUEST';
  const isFreeSell = !isRequest && Number(post.finalPrice) === 0;
  const priceText = isFreeSell ? 'FREE' : formatINR(post.finalPrice);
  const priceTone = isFreeSell ? 'text-emerald-600' : 'text-neutral-950';
  const meta = [categoryLabels[post.category] || post.category];
  // On deals where I am the counterparty, `counterparty` is me; avoid "With <my name>".
  const isOtherCounterparty =
    post.counterparty?.name && String(post.counterparty._id) !== String(currentUserId);
  if (isOtherCounterparty) {
    meta.push(`With ${post.counterparty.name}`);
  }

  return (
    <li>
      <Link
        to={`/post/${post._id}`}
        state={{ from: '/dashboard' }}
        className="block rounded-3xl border border-neutral-200 bg-white p-4 text-neutral-950 shadow-lg shadow-black/30 transition-colors duration-200 hover:border-[#8430f5]/50 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 sm:p-5"
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-700">
            <Check size={12} aria-hidden="true" />
            Done
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-neutral-700">
            {isRequest ? (
              <HandHeart size={12} aria-hidden="true" />
            ) : (
              <Tag size={12} aria-hidden="true" />
            )}
            {isRequest ? 'Request' : 'Sell'}
          </span>
          <time dateTime={post.doneAt} className="ml-auto text-xs text-neutral-500">
            {relativeTime(post.doneAt)}
          </time>
        </div>

        <div className="mt-3 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="break-words text-base font-bold leading-snug text-neutral-950">{post.title}</h3>
            <p className="mt-1 break-words text-xs text-neutral-600">{meta.join(' · ')}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
              Final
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

export default function HistoryList({ tab }) {
  const toast = useToast();
  const { user } = useAuth();
  const sentinelRef = useRef(null);
  const emptyCopy = EMPTY_COPY[tab] || EMPTY_COPY.bought;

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
    queryKey: ['users', 'history', tab],
    queryFn: ({ pageParam, signal }) => getHistory({ tab, cursor: pageParam, signal }),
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
    if (error) toast.error(error.message || 'Could not load your history.');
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
            Loading your history
          </span>
          <ListSkeleton />
        </>
      ) : null}

      {showFullError ? (
        <ListError
          title="Couldn't load your history"
          message={error?.message}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : null}

      {showEmpty ? (
        <EmptyList
          icon={emptyCopy.icon}
          title={emptyCopy.title}
          message={emptyCopy.message}
          ctaTo={emptyCopy.ctaTo}
          ctaLabel={emptyCopy.ctaLabel}
          ctaIcon={emptyCopy.ctaIcon}
        />
      ) : null}

      {items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {items.map((post) => (
              <HistoryCard key={post._id} post={post} currentUserId={user?._id} />
            ))}
          </ul>

          {isFetchNextPageError ? (
            <div className="mt-4">
              <PaginationError
                message="Couldn't load more history."
                onRetry={() => fetchNextPage()}
                retrying={isFetchingNextPage}
              />
            </div>
          ) : null}

          {isFetchingNextPage ? <LoadingMore label="Loading more history…" /> : null}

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

import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Check, HandHeart, Plus, Search, ShoppingBag, Tag } from 'lucide-react';
import { EndOfFeed } from '../feed/FeedStates';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { CATEGORIES } from '../../lib/constants';
import { formatINR, relativeTime } from '../../lib/postFormat';
import { getHistory } from '../../lib/postsApi';
import { DashboardListRow, DashboardTabHeader } from './DashboardUI';
import {
  EmptyList,
  ListError,
  ListSkeleton,
  LoadingMore,
  PaginationError,
} from './ListStates';

const categoryLabels = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

const TAB_COPY = {
  bought: {
    heading: 'Bought',
    subtitleWord: 'item you bought',
    subtitlePlural: 'items you bought',
    icon: ShoppingBag,
    title: 'Nothing here yet',
    message: 'Done deals where you are the buyer show up here.',
    ctaTo: '/home',
    ctaLabel: 'Browse the feed',
    ctaIcon: Search,
  },
  sold: {
    heading: 'Sold',
    subtitleWord: 'item you sold',
    subtitlePlural: 'items you sold',
    icon: Tag,
    title: 'Nothing here yet',
    message: 'Your done SELL posts and requests you fulfilled show up here.',
    ctaTo: '/create',
    ctaLabel: 'Create a post',
    ctaIcon: Plus,
  },
  fulfilled: {
    heading: 'Fulfilled',
    subtitleWord: 'fulfilled request',
    subtitlePlural: 'fulfilled requests',
    icon: HandHeart,
    title: 'Nothing here yet',
    message: 'Requests you gave an item for and that were marked done show up here.',
    ctaTo: '/home',
    ctaLabel: 'Browse the feed',
    ctaIcon: Search,
  },
};

function HistoryCard({ post, currentUserId, tab, index }) {
  const isRequest = post.type === 'REQUEST';
  const isFreeSell = !isRequest && Number(post.finalPrice) === 0;
  const priceText = isFreeSell ? 'FREE' : formatINR(post.finalPrice);
  const priceTone = isFreeSell ? 'text-[#34d399]' : 'text-neutral-950';
  const meta = [categoryLabels[post.category] || post.category, relativeTime(post.doneAt)];
  const isOtherCounterparty =
    post.counterparty?.name && String(post.counterparty._id) !== String(currentUserId);
  if (isOtherCounterparty) {
    meta.push(`With ${post.counterparty.name}`);
  }

  return (
    <DashboardListRow
      to={`/post/${post._id}`}
      state={{ from: `/dashboard?tab=${tab}` }}
      icon={isRequest ? HandHeart : Tag}
      title={post.title}
      chips={[
        {
          label: isRequest ? 'Request' : 'Sell',
          className: 'border-accent-600/40 bg-accent-600/15 text-accent-800',
        },
        {
          label: 'Done',
          icon: Check,
          className: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400',
        },
      ]}
      meta={meta.filter(Boolean).join(' · ')}
      priceLabel="Final"
      priceValue={priceText}
      priceTone={priceTone}
      index={index}
    />
  );
}

export default function HistoryList({ tab }) {
  const toast = useToast();
  const { user } = useAuth();
  const sentinelRef = useRef(null);
  const copy = TAB_COPY[tab] || TAB_COPY.bought;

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
  const subtitle = isPending
    ? 'Loading history…'
    : `${items.length} ${items.length === 1 ? copy.subtitleWord : copy.subtitlePlural}`;

  return (
    <div aria-busy={isFetching}>
      <DashboardTabHeader title={copy.heading} subtitle={subtitle} />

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
          icon={copy.icon}
          title={copy.title}
          message={copy.message}
          ctaTo={copy.ctaTo}
          ctaLabel={copy.ctaLabel}
          ctaIcon={copy.ctaIcon}
        />
      ) : null}

      {items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {items.map((post, index) => (
              <HistoryCard
                key={post._id}
                post={post}
                currentUserId={user?._id}
                tab={tab}
                index={index}
              />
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

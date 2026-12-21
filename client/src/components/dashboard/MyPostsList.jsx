import { useEffect, useMemo, useRef } from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { Check, HandHeart, Inbox, Plus, Tag } from 'lucide-react';
import { EndOfFeed } from '../feed/FeedStates';
import { useToast } from '../../hooks/useToast';
import { CATEGORIES } from '../../lib/constants';
import { formatINR, getPriceDisplay, relativeTime } from '../../lib/postFormat';
import { getMyPosts } from '../../lib/postsApi';
import { DashboardListRow, DashboardTabHeader } from './DashboardUI';
import {
  EmptyList,
  ListError,
  ListSkeleton,
  LoadingMore,
  PaginationError,
} from './ListStates';

const PRICE_TONES = {
  free: 'text-[#34d399]',
  price: 'text-neutral-950',
  budget: 'text-accent-800',
  open: 'text-accent-800',
};

const categoryLabels = Object.fromEntries(CATEGORIES.map((item) => [item.value, item.label]));

function MyPostCard({ post, index }) {
  const isRequest = post.type === 'REQUEST';
  const isDone = post.status === 'DONE';
  const activePrice = isDone ? null : getPriceDisplay(post);
  const priceText = isDone ? formatINR(post.finalPrice ?? post.price) : activePrice.text;
  const priceTone = isDone ? PRICE_TONES.price : PRICE_TONES[activePrice.tone] || PRICE_TONES.price;
  const when = isDone && post.doneAt ? post.doneAt : post.createdAt;
  const metaParts = [categoryLabels[post.category] || post.category, relativeTime(when)];
  if (isDone && post.counterparty?.name) {
    metaParts.push(`With ${post.counterparty.name}`);
  }

  const chips = [
    {
      label: isRequest ? 'Request' : 'Sell',
      className: 'border-accent-600/40 bg-accent-600/15 text-accent-800',
    },
  ];
  if (isDone) {
    chips.push({
      label: 'Done',
      icon: Check,
      className: 'border-emerald-500/35 bg-emerald-500/12 text-emerald-400',
    });
  }

  return (
    <DashboardListRow
      to={`/post/${post._id}`}
      state={{ from: '/dashboard?tab=my' }}
      icon={isRequest ? HandHeart : Tag}
      title={post.title}
      chips={chips}
      meta={metaParts.filter(Boolean).join(' · ')}
      priceLabel={isDone ? 'Final' : 'Price'}
      priceValue={priceText}
      priceTone={priceTone}
      editTo={post.status === 'ACTIVE' ? `/post/${post._id}/edit` : undefined}
      index={index}
    />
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
    ? 'Loading your posts…'
    : `${items.length} ${items.length === 1 ? 'post' : 'posts'} you created`;

  return (
    <div aria-busy={isFetching}>
      <DashboardTabHeader title="My posts" subtitle={subtitle} />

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
          title="Nothing here yet"
          message="List a device you no longer need, or ask for something you are looking for."
          ctaTo="/create"
          ctaLabel="Create your first post"
          ctaIcon={Plus}
        />
      ) : null}

      {items.length > 0 ? (
        <>
          <ul className="space-y-3">
            {items.map((post, index) => (
              <MyPostCard key={post._id} post={post} index={index} />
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

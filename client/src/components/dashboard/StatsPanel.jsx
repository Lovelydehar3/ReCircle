import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { WakingNotice } from '../feed/FeedStates';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../lib/postFormat';
import { getMyStats } from '../../lib/postsApi';
import { ListError } from './ListStates';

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

function StatsSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {Array.from({ length: 6 }, (_value, index) => (
        <div key={index} className="rounded-2xl bg-white p-4 shadow-lg shadow-black/30 sm:p-5">
          <div className="h-3 w-2/3 animate-pulse rounded-md bg-neutral-200" />
          <div className="mt-3 h-8 w-1/2 animate-pulse rounded-lg bg-neutral-200" />
        </div>
      ))}
    </div>
  );
}

export default function StatsPanel() {
  const toast = useToast();

  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['users', 'stats'],
    queryFn: ({ signal }) => getMyStats({ signal }),
  });

  const isWaking = useDelayedFlag(isPending && !isError, WAKING_DELAY_MS);

  useEffect(() => {
    if (error) toast.error(error.message || 'Could not load your stats.');
    // Toast only when a new error arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const showFullError = isError && !data;

  const tiles = data
    ? [
        { label: 'Total posts', value: data.totalPosts },
        { label: 'Done deals', value: data.doneDeals },
        { label: 'Bought', value: data.bought },
        { label: 'Sold', value: data.sold },
        { label: 'Fulfilled requests', value: data.fulfilled },
        { label: 'Earned from my sales', value: formatINR(data.earned) },
      ]
    : [];

  return (
    <section aria-labelledby="stats-heading" aria-busy={isFetching}>
      <h2 id="stats-heading" className="sr-only">
        Your stats
      </h2>

      {isPending ? (
        <>
          {isWaking ? <WakingNotice /> : null}
          <span className="sr-only" role="status">
            Loading your stats
          </span>
          <StatsSkeleton />
        </>
      ) : null}

      {showFullError ? (
        <ListError
          title="Couldn't load your stats"
          message={error?.message}
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : null}

      {data ? (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {tiles.map((tile) => (
              <div
                key={tile.label}
                className="rounded-2xl bg-white p-4 text-neutral-950 shadow-lg shadow-black/30 sm:p-5"
              >
                <dt className="text-[11px] font-semibold uppercase leading-relaxed tracking-[0.16em] text-[#4c1d95]">
                  {tile.label}
                </dt>
                <dd className="mt-2 break-words text-2xl font-extrabold tracking-tight text-[#7c3aed] sm:text-3xl">
                  {tile.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 rounded-2xl border border-purple-200 bg-purple-100 px-4 py-3 text-xs font-medium leading-relaxed text-[#4c1d95]">
            Earned from my sales is self-reported from the final prices of your done SELL posts.
            Fulfilled requests are not counted in earnings.
          </p>
        </>
      ) : null}
    </section>
  );
}

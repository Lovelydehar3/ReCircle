import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { Info } from 'lucide-react';
import { WakingNotice } from '../feed/FeedStates';
import { useToast } from '../../hooks/useToast';
import { cardReveal, cardRevealTransition } from '../../lib/motion';
import { formatINR } from '../../lib/postFormat';
import { getMyStats } from '../../lib/postsApi';
import { DashboardStatCard } from './DashboardUI';
import { ListError } from './ListStates';

const WAKING_DELAY_MS = 3000;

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
    <div aria-hidden="true" className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_value, index) => (
        <div
          key={index}
          className="rounded-[24px] border border-neutral-200 bg-white p-5 md:p-6"
        >
          <div className="skeleton h-2.5 w-2/3 rounded-md motion-safe:animate-shimmer" />
          <div className="skeleton mt-3.5 h-8 w-1/2 rounded-lg motion-safe:animate-shimmer" />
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const showFullError = isError && !data;

  const tiles = data
    ? [
        { label: 'Total posts', value: data.totalPosts },
        { label: 'Done deals', value: data.doneDeals },
        { label: 'Bought', value: data.bought },
        { label: 'Sold', value: data.sold },
        { label: 'Fulfilled', value: data.fulfilled },
        { label: 'Earned', value: formatINR(data.earned) },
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
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {tiles.map((tile, index) => (
              <m.div
                key={tile.label}
                {...cardReveal}
                transition={cardRevealTransition(index)}
                className="h-full"
              >
                <DashboardStatCard label={tile.label} value={tile.value} />
              </m.div>
            ))}
          </dl>
          <p className="mt-4 flex items-start gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-2.5 text-xs leading-relaxed text-emerald-400">
            <Info size={14} aria-hidden="true" className="mt-0.5 shrink-0 text-emerald-400" />
            <span>
              Earned from my sales is self-reported from final prices of your done SELL posts.
              Fulfilled requests are not counted.
            </span>
          </p>
        </>
      ) : null}
    </section>
  );
}

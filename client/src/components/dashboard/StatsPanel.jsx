import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Info } from 'lucide-react';
import { WakingNotice } from '../feed/FeedStates';
import { useToast } from '../../hooks/useToast';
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
          className="rounded-3xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5"
        >
          <div className="h-2.5 w-2/3 animate-pulse rounded-md bg-white/10" />
          <div className="mt-3 h-7 w-1/2 animate-pulse rounded-lg bg-white/10" />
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
            {tiles.map((tile) => (
              <DashboardStatCard key={tile.label} label={tile.label} value={tile.value} />
            ))}
          </dl>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] leading-relaxed text-white/45">
            <Info size={12} aria-hidden="true" className="shrink-0 text-[#a855f7]/70" />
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

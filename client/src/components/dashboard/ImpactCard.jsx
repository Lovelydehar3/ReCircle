import { useQuery } from '@tanstack/react-query';
import { Leaf, RefreshCw } from 'lucide-react';
import { getMyStats } from '../../lib/postsApi';
import { DashboardSection } from './DashboardUI';
import { BUTTON_BASE } from './ListStates';

function ImpactSkeleton() {
  return (
    <div aria-hidden="true" className="mt-5 border-t border-neutral-200 pt-5">
      <div className="skeleton h-2.5 w-24 rounded-md motion-safe:animate-shimmer" />
      <div className="skeleton mt-3 h-8 w-14 rounded-lg motion-safe:animate-shimmer" />
    </div>
  );
}

export default function ImpactCard() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['users', 'stats'],
    queryFn: ({ signal }) => getMyStats({ signal }),
  });

  const hasDeals = Boolean(data && data.doneDeals > 0);

  return (
    <DashboardSection
      id="impact-heading"
      icon={Leaf}
      title="E-waste kept in use"
    >
      {isPending ? (
        <>
          <span className="sr-only" role="status">
            Loading devices reused
          </span>
          <ImpactSkeleton />
        </>
      ) : null}

      {isError && !data ? (
        <div
          role="alert"
          className="mt-5 flex flex-col items-start gap-3 border-t border-neutral-200 pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-semibold text-neutral-950">Couldn&apos;t load devices reused</p>
            <p className="mt-1 text-xs text-neutral-500">
              {error?.message || 'Something went wrong. Try again in a moment.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={`${BUTTON_BASE} shrink-0 border border-neutral-300 bg-neutral-100 text-neutral-950 hover:border-accent-600/50 hover:bg-accent-600/15`}
          >
            <RefreshCw
              size={15}
              aria-hidden="true"
              className={isFetching ? 'animate-spin' : undefined}
            />
            Retry
          </button>
        </div>
      ) : null}

      {data ? (
        <>
          <div className="mt-5 border-t border-neutral-200 pt-5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-500 sm:text-[11px]">
              Devices reused
            </p>
            <p className="mt-2.5 text-2xl font-extrabold leading-none tracking-tight text-neutral-950 sm:text-3xl">
              {data.doneDeals}
            </p>
          </div>
          {hasDeals ? null : (
            <p className="mt-3 text-xs leading-relaxed text-neutral-500">
              No done deals yet. Mark a deal done to track devices reused here.
            </p>
          )}
        </>
      ) : null}
    </DashboardSection>
  );
}

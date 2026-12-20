import { useQuery } from '@tanstack/react-query';
import { Leaf, RefreshCw } from 'lucide-react';
import { estimateImpactKg } from '../../lib/impact';
import { getMyStats } from '../../lib/postsApi';
import { BUTTON_BASE } from './ListStates';

const kgFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

function ImpactSkeleton() {
  return (
    <div aria-hidden="true" className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
      <div>
        <div className="skeleton h-3 w-24 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton mt-3 h-8 w-24 rounded-lg motion-safe:animate-shimmer" />
      </div>
      <div>
        <div className="skeleton h-3 w-20 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton mt-3 h-8 w-16 rounded-lg motion-safe:animate-shimmer" />
      </div>
    </div>
  );
}

export default function ImpactCard() {
  // Same query key as StatsPanel, so React Query shares the cached response.
  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['users', 'stats'],
    queryFn: ({ signal }) => getMyStats({ signal }),
  });

  const kg = data ? estimateImpactKg(data.doneByCategory) : 0;
  const hasDeals = Boolean(data && data.doneDeals > 0);

  return (
    <section
      aria-labelledby="impact-heading"
      aria-busy={isFetching}
      className="rounded-[2rem] border border-line bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-600/15 text-accent-400">
          <Leaf size={22} aria-hidden="true" />
        </span>
        <h2
          id="impact-heading"
          className="text-base font-extrabold uppercase tracking-tight text-ink sm:text-lg"
        >
          E-waste kept in use
        </h2>
        <span className="ml-auto inline-flex items-center rounded-full border border-accent-500/30 bg-accent-600/15 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-accent-300">
          Estimate
        </span>
      </div>

      {isPending ? (
        <>
          <span className="sr-only" role="status">
            Loading your impact estimate
          </span>
          <ImpactSkeleton />
        </>
      ) : null}

      {isError && !data ? (
        <div
          role="alert"
          className="mt-5 flex flex-col items-start gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-semibold text-ink">Couldn&apos;t estimate your impact</p>
            <p className="mt-1 text-xs text-ink-dim">
              {error?.message || 'Something went wrong. Try again in a moment.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={`${BUTTON_BASE} shrink-0 border border-line bg-surface-2 text-ink hover:bg-white/10`}
          >
            <RefreshCw
              size={16}
              aria-hidden="true"
              className={isFetching ? 'animate-spin' : undefined}
            />
            Retry
          </button>
        </div>
      ) : null}

      {data ? (
        <>
          <div className="mt-5 grid grid-cols-2 gap-4 border-t border-line pt-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-dim">
                <span className="block sm:inline">Estimated</span>{' '}
                <span className="block sm:inline">e-waste avoided</span>
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-accent-400">
                {kgFormatter.format(kg)}
                <span className="ml-1 text-base font-bold text-ink-dim">kg</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink-dim">
                Devices reused
              </p>
              <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-ink">
                {data.doneDeals}
              </p>
            </div>
          </div>
          {hasDeals ? null : (
            <p className="mt-4 text-sm leading-relaxed text-ink-dim">
              No done deals yet. Mark a deal done and your estimate starts here.
            </p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-ink-dim">
            A rough estimate based on average device weights by category; not a measured value.
          </p>
        </>
      ) : null}
    </section>
  );
}

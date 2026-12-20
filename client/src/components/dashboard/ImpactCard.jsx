import { useQuery } from '@tanstack/react-query';
import { Leaf, RefreshCw } from 'lucide-react';
import { estimateImpactKg } from '../../lib/impact';
import { getMyStats } from '../../lib/postsApi';
import { DashboardSection } from './DashboardUI';
import { BUTTON_BASE } from './ListStates';

const kgFormatter = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

function ImpactSkeleton() {
  return (
    <div aria-hidden="true" className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.08] pt-5">
      <div>
        <div className="skeleton h-2.5 w-24 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton mt-3 h-8 w-20 rounded-lg motion-safe:animate-shimmer" />
      </div>
      <div>
        <div className="skeleton h-2.5 w-20 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton mt-3 h-8 w-14 rounded-lg motion-safe:animate-shimmer" />
      </div>
    </div>
  );
}

export default function ImpactCard() {
  const { data, error, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['users', 'stats'],
    queryFn: ({ signal }) => getMyStats({ signal }),
  });

  const kg = data ? estimateImpactKg(data.doneByCategory) : 0;
  const hasDeals = Boolean(data && data.doneDeals > 0);

  return (
    <DashboardSection
      id="impact-heading"
      icon={Leaf}
      title="E-waste kept in use"
      badge="Estimate"
    >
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
          className="mt-5 flex flex-col items-start gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-semibold text-white">Couldn&apos;t estimate your impact</p>
            <p className="mt-1 text-xs text-white/60">
              {error?.message || 'Something went wrong. Try again in a moment.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className={`${BUTTON_BASE} shrink-0 border border-white/15 bg-white/[0.06] text-white hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/15`}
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
          <div className="mt-5 grid grid-cols-2 divide-x divide-white/[0.08] border-t border-white/[0.08] pt-5">
            <div className="pr-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 sm:text-[11px]">
                Estimated e-waste avoided
              </p>
              <p className="mt-2.5 bg-gradient-to-r from-white via-[#e9d5ff] to-[#a855f7] bg-clip-text text-2xl font-black leading-none tracking-tight text-transparent sm:text-3xl">
                {kgFormatter.format(kg)}
                <span className="ml-1.5 text-sm font-semibold text-white/60">kg</span>
              </p>
            </div>
            <div className="pl-4 sm:pl-6">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/60 sm:text-[11px]">
                Devices reused
              </p>
              <p className="mt-2.5 bg-gradient-to-r from-white via-[#e9d5ff] to-[#a855f7] bg-clip-text text-2xl font-black leading-none tracking-tight text-transparent sm:text-3xl">
                {data.doneDeals}
              </p>
            </div>
          </div>
          {hasDeals ? null : (
            <p className="mt-3 text-xs leading-relaxed text-white/60">
              No done deals yet. Mark a deal done and your estimate starts here.
            </p>
          )}
          <p className="mt-3 text-[11px] leading-relaxed text-white/50">
            A rough estimate based on average device weights by category; not a measured value.
          </p>
        </>
      ) : null}
    </DashboardSection>
  );
}

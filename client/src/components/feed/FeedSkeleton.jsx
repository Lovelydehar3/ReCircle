function SkeletonCard() {
  return (
    <li className="overflow-hidden rounded-3xl border border-line bg-surface">
      <div className="flex items-center gap-3 px-4 py-3 sm:px-5">
        <div className="skeleton h-10 w-10 rounded-full motion-safe:animate-shimmer" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-3.5 w-1/3 rounded-md motion-safe:animate-shimmer" />
          <div className="skeleton h-3 w-1/2 rounded-md motion-safe:animate-shimmer" />
        </div>
      </div>
      <div className="skeleton aspect-[4/3] w-full motion-safe:animate-shimmer sm:aspect-[16/10]" />
      <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5">
        <div className="skeleton h-5 w-3/4 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton h-4 w-full rounded-md motion-safe:animate-shimmer" />
        <div className="flex gap-2">
          <div className="skeleton h-6 w-16 rounded-full motion-safe:animate-shimmer" />
          <div className="skeleton h-6 w-24 rounded-full motion-safe:animate-shimmer" />
        </div>
      </div>
    </li>
  );
}

export default function FeedSkeleton({ count = 3 }) {
  return (
    <ul aria-hidden="true" className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_value, index) => (
        <SkeletonCard key={index} />
      ))}
    </ul>
  );
}

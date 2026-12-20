function SkeletonCard() {
  return (
    <li className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-2 px-3 py-2">
        <div className="skeleton h-7 w-7 rounded-full motion-safe:animate-shimmer" />
        <div className="flex-1 space-y-1.5">
          <div className="skeleton h-3 w-1/3 rounded-md motion-safe:animate-shimmer" />
          <div className="skeleton h-2.5 w-1/2 rounded-md motion-safe:animate-shimmer" />
        </div>
      </div>
      <div className="skeleton h-40 w-full motion-safe:animate-shimmer" />
      <div className="space-y-2 p-3">
        <div className="skeleton h-4 w-3/4 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton h-3 w-1/2 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton h-9 w-full rounded-full motion-safe:animate-shimmer" />
      </div>
    </li>
  );
}

export default function FeedSkeleton({ count = 4 }) {
  return (
    <ul aria-hidden="true" className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_value, index) => (
        <SkeletonCard key={index} />
      ))}
    </ul>
  );
}

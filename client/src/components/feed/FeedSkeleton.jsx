function SkeletonCard() {
  return (
    <li className="flex flex-col overflow-hidden rounded-[28px] border border-neutral-200 bg-white">
      <div className="flex items-center gap-2.5 px-4 pb-3 pt-4 md:px-5">
        <div className="skeleton h-9 w-9 shrink-0 rounded-full motion-safe:animate-shimmer" />
        <div className="flex-1 space-y-1.5">
          <div className="skeleton h-3 w-1/3 rounded-md motion-safe:animate-shimmer" />
          <div className="skeleton h-2.5 w-1/2 rounded-md motion-safe:animate-shimmer" />
        </div>
      </div>
      <div className="skeleton aspect-video w-full motion-safe:animate-shimmer" />
      <div className="flex-1 space-y-2.5 p-5 md:p-8">
        <div className="skeleton h-4 w-3/4 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton h-3 w-1/2 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton h-3 w-2/3 rounded-md motion-safe:animate-shimmer" />
        <div className="skeleton mt-4 h-11 w-full rounded-full motion-safe:animate-shimmer" />
      </div>
    </li>
  );
}

export default function FeedSkeleton({ count = 4 }) {
  return (
    <ul
      aria-hidden="true"
      className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }, (_value, index) => (
        <SkeletonCard key={index} />
      ))}
    </ul>
  );
}

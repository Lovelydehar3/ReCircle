import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, MapPin, Search } from 'lucide-react';
import { m } from 'framer-motion';
import { cardReveal, cardRevealTransition } from '../../lib/motion';

export default function LostFoundCard({ post, index = 0 }) {
  const location = useLocation();
  const [imageFailed, setImageFailed] = useState(false);
  const kind = post.kind || post.lostKind || 'LOST';
  const isLost = kind === 'LOST';

  return (
    <m.li {...cardReveal} transition={cardRevealTransition(index)} className="flex h-full">
      <Link
        to={`/lost-found/${post._id}`}
        state={{ from: `${location.pathname}${location.search}` }}
        className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
      >
        <div className="relative aspect-video overflow-hidden bg-neutral-50">
          {post.imageUrl && !imageFailed ? (
            <img
              src={post.imageUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              alt={post.itemName}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgb(var(--accent-600-rgb)/0.4),transparent_55%),radial-gradient(circle_at_80%_80%,rgb(var(--alt-500-rgb)/0.3),transparent_55%)] transition-transform duration-700 ease-out group-hover:scale-110">
              <span className="flex h-16 w-16 items-center justify-center rounded-[22px] border border-neutral-300 bg-neutral-100 text-neutral-950 shadow-[0_0_32px_rgb(var(--accent-600-rgb)/0.35)] backdrop-blur-xl">
                <Search size={30} strokeWidth={1.8} aria-hidden="true" />
              </span>
            </div>
          )}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/20 to-transparent"
          />
          <span
            className={`absolute left-3 top-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] backdrop-blur-md ${
              isLost
                ? 'border border-accent-600/25 bg-accent-600/10 text-accent-800'
                : 'border-accent-400/40 bg-accent-600/80 text-white shadow-[0_0_20px_rgb(var(--accent-600-rgb)/0.4)]'
            }`}
          >
            {kind}
          </span>
          {post.category ? (
            <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-md">
              {post.category.replace('_', ' ')}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-8">
          <h2 className="truncate text-base font-bold leading-snug tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-600">
            {post.itemName}
          </h2>
          <div className="mt-2.5 space-y-1.5 text-xs text-neutral-600">
            <p className="flex items-center gap-1.5 truncate">
              <MapPin size={13} aria-hidden="true" className="shrink-0 text-accent-600" />
              <span className="truncate">{post.place}</span>
            </p>
            <p className="flex items-center gap-1.5 truncate">
              <CalendarDays size={13} aria-hidden="true" className="shrink-0 text-accent-600" />
              <time dateTime={post.eventDate} className="truncate">
                {post.eventDate}
              </time>
            </p>
          </div>
          <p className="mt-2.5 truncate text-[11px] font-medium uppercase tracking-[0.06em] text-neutral-500">
            {[post.owner?.name, post.owner?.department, post.owner?.year ? `Year ${post.owner.year}` : null]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div className="mt-auto pt-4">
            <span className="flex h-11 w-full items-center justify-center rounded-full border border-accent-600/25 bg-accent-600/10 text-xs font-bold uppercase tracking-[0.14em] text-accent-800 transition-all duration-300 group-hover:border-transparent group-hover:bg-accent-700 group-hover:text-white group-hover:shadow-[0_0_28px_rgb(var(--accent-600-rgb)/0.35)]">
              View details
            </span>
          </div>
        </div>
      </Link>
    </m.li>
  );
}

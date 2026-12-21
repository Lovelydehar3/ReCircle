import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, CalendarClock, PackageCheck, Tag } from 'lucide-react';
import { m } from 'framer-motion';
import DeviceArt from '../art/DeviceArt';
import { getCategoryLabel, STUDY_CATEGORY_VALUES } from '../../lib/constants';
import { getPostDetails } from '../../lib/categoryFields';
import { cardReveal, cardRevealTransition } from '../../lib/motion';
import { getInitials, getPriceDisplay, relativeTime } from '../../lib/postFormat';

// Instagram-style card: owner row, big image area, then the details.
export default function PostCard({ post, index = 0 }) {
  const location = useLocation();
  const isStudy = STUDY_CATEGORY_VALUES.includes(post.category);
  const details = getPostDetails(post).filter((item) => !['hasBill', 'accessories'].includes(item.field)).slice(0, 4);
  const isRequest = post.type === 'REQUEST';
  const price = getPriceDisplay(post);
  const owner = post.owner || {};
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <m.li {...cardReveal} transition={cardRevealTransition(index)} className="flex h-full">
      <Link
        to={`/post/${post._id}`}
        state={{ from: `${location.pathname}${location.search}` }}
        className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
      >
        <div className="flex items-center justify-between gap-2 px-4 pb-3 pt-4 md:px-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-600/35 bg-gradient-to-br from-accent-600/30 to-alt-500/15 text-[11px] font-bold text-accent-800"
            >
              {getInitials(owner.name)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-bold tracking-tight text-neutral-950">{owner.name}</p>
              <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-neutral-500">
                {[owner.department, owner.year ? `Year ${owner.year}` : null]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <time
            dateTime={post.createdAt}
            className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.1em] text-neutral-500"
          >
            {relativeTime(post.createdAt)}
          </time>
        </div>

        <div className="relative aspect-video overflow-hidden bg-neutral-50">
          {post.imageUrl && !imageFailed ? (
            <img
              src={post.imageUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              alt={post.title}
            />
          ) : isStudy ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-amber-100 to-orange-200 px-6 text-center">
              <BookOpen size={30} aria-hidden="true" className="text-amber-800" />
              <p className="text-lg font-bold text-amber-950">{getCategoryLabel(post.category)}</p>
              <p className="w-full truncate text-xs font-semibold text-amber-900">
                {[post.subject, post.semester && `Semester ${post.semester}`].filter(Boolean).join(' · ')}
              </p>
            </div>
          ) : (
            <DeviceArt
              category={post.category}
              className="h-full w-full transition-transform duration-700 ease-out group-hover:scale-110"
            />
          )}
          <div
            aria-hidden="true"
            hidden={isStudy && (!post.imageUrl || imageFailed)}
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/20 to-transparent"
          />
          <span
            className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${
              isRequest
                ? 'border-white/15 bg-black/55 text-white'
                : 'border-accent-400/40 bg-accent-600/80 text-white shadow-[0_0_20px_rgb(var(--accent-600-rgb)/0.4)]'
            }`}
          >
            <Tag size={11} aria-hidden="true" />
            {isRequest ? 'Request' : 'Sell'}
          </span>
          <span
            className={`absolute right-3 top-3 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-[0.12em] backdrop-blur-md ${
              price.tone === 'free'
                ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-300'
                : 'border-white/15 bg-black/55 text-white'
            }`}
          >
            {price.text}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-8">
          <h3 className="truncate text-base font-bold leading-snug tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-600">
            {post.title}
          </h3>
          <div className="mt-2.5 space-y-1.5 text-xs text-neutral-600">
            <p className="flex items-center gap-1.5 truncate">
              <PackageCheck size={13} aria-hidden="true" className="shrink-0 text-accent-600" />
              <span className="truncate font-medium uppercase tracking-[0.06em]">
                {getCategoryLabel(post.category)}
              </span>
            </p>
            {details.length > 0 ? (
              <dl className="flex flex-wrap gap-1.5 py-1">
                {details.map((item) => (
                  <div key={item.field} className={`flex max-w-full gap-1 rounded-full border px-2.5 py-1 ${isStudy ? 'border-amber-300 bg-amber-50' : 'border-neutral-200 bg-neutral-50'}`}>
                    <dt className="text-neutral-500">{item.label}:</dt>
                    <dd className="truncate font-semibold text-neutral-800">{item.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            <p className="flex items-center gap-1.5 truncate">
              <CalendarClock size={13} aria-hidden="true" className="shrink-0 text-accent-600" />
              <span className="truncate">{relativeTime(post.createdAt)}</span>
            </p>
          </div>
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

import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarClock, MapPin, PackageCheck, Tag } from 'lucide-react';
import DeviceArt from '../art/DeviceArt';
import { getInitials, getPriceDisplay, relativeTime } from '../../lib/postFormat';

// Instagram-style card: owner row, big image area, then the details.
export default function PostCard({ post }) {
  const location = useLocation();
  const isRequest = post.type === 'REQUEST';
  const price = getPriceDisplay(post);
  const owner = post.owner || {};
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <li className="flex">
      <Link
        to={`/post/${post._id}`}
        state={{ from: `${location.pathname}${location.search}` }}
        className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-lg transition-colors duration-200 hover:border-[#8430f5]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
      >
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-[10px] font-bold text-[#7c3aed]"
            >
              {getInitials(owner.name)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-semibold text-neutral-950">{owner.name}</p>
              <p className="truncate text-[11px] text-neutral-500">
                {[owner.department, owner.year ? `Year ${owner.year}` : null]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
          </div>
          <time dateTime={post.createdAt} className="shrink-0 text-[11px] text-neutral-500">
            {relativeTime(post.createdAt)}
          </time>
        </div>

        <div className="relative">
          {post.imageUrl && !imageFailed ? (
            <img
              src={post.imageUrl}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              alt={post.title}
            />
          ) : (
            <DeviceArt
              category={post.category}
              className="h-40 w-full transition-transform duration-500 group-hover:scale-[1.02]"
            />
          )}
          <span className={`absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${isRequest ? 'bg-black/60 text-white' : 'bg-[#8430f5] text-white'}`}>
            <Tag size={11} aria-hidden="true" />
            {isRequest ? 'Request' : 'Sell'}
          </span>
          <span className={`absolute right-2.5 top-2.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${price.tone === 'free' ? 'bg-emerald-600 text-white' : 'bg-white/90 text-neutral-950'}`}>
            {price.text}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-3">
          <h3 className="truncate text-[15px] font-bold leading-snug text-neutral-950">
            {post.title}
          </h3>
          <div className="mt-1.5 space-y-1 text-xs text-neutral-600">
            <p className="flex items-center gap-1.5 truncate">
              <PackageCheck size={13} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
              <span className="truncate">{post.category ? post.category : 'Other'}</span>
            </p>
            {post.condition ? (
              <p className="flex items-center gap-1.5 truncate">
                <Tag size={13} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
                <span className="truncate">{post.condition.replace('_', ' ')}</span>
              </p>
            ) : null}
            {post.pickupPlace ? (
              <p className="flex items-center gap-1.5 truncate">
                <MapPin size={13} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
                <span className="truncate">{post.pickupPlace}</span>
              </p>
            ) : null}
            <p className="flex items-center gap-1.5 truncate">
              <CalendarClock size={13} aria-hidden="true" className="shrink-0 text-[#7c3aed]" />
              <span className="truncate">{relativeTime(post.createdAt)}</span>
            </p>
          </div>
          <div className="mt-auto pt-3">
            <span className="flex h-9 w-full items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-xs font-semibold text-[#5b21b6] transition-colors duration-150 group-hover:border-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white">
              View details
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

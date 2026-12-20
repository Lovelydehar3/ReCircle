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
    <li>
      <Link
        to={`/post/${post._id}`}
        state={{ from: `${location.pathname}${location.search}` }}
        className="group block overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-2xl shadow-black/40 transition-colors duration-200 hover:border-[#8430f5]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
      >
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-xs font-bold text-[#7c3aed]"
            >
              {getInitials(owner.name)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold text-neutral-950">{owner.name}</p>
              <p className="mt-0.5 truncate text-xs text-neutral-600">
                {[owner.department, owner.year ? `Year ${owner.year}` : null]
                  .filter(Boolean)
                  .join(', ')}
              </p>
            </div>
          </div>
          <time dateTime={post.createdAt} className="shrink-0 text-xs text-neutral-500">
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
              className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:aspect-[16/10]"
              alt={post.title}
            />
          ) : (
            <DeviceArt
              category={post.category}
              className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.02] sm:aspect-[16/10]"
            />
          )}
          <span className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur ${isRequest ? 'bg-black/60 text-white' : 'bg-[#8430f5] text-white'}`}>
            <Tag size={14} aria-hidden="true" />
            {isRequest ? 'Request' : 'Sell'}
          </span>
          <span className={`absolute right-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur ${price.tone === 'free' ? 'bg-emerald-600 text-white' : 'bg-white/90 text-neutral-950'}`}>
            {price.text}
          </span>
        </div>

        <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5">
          <h3 className="break-words text-lg font-bold leading-snug text-neutral-950">{post.title}</h3>
          <div className="space-y-2 text-sm text-neutral-600">
            <p className="flex items-center gap-2"><PackageCheck size={15} aria-hidden="true" className="text-[#7c3aed]" /><span>{post.category ? post.category : 'Other'}</span></p>
            {post.condition ? <p className="flex items-center gap-2"><Tag size={15} aria-hidden="true" className="text-[#7c3aed]" /><span>{post.condition.replace('_', ' ')}</span></p> : null}
            {post.pickupPlace ? <p className="flex items-center gap-2"><MapPin size={15} aria-hidden="true" className="text-[#7c3aed]" /><span>{post.pickupPlace}</span></p> : null}
            <p className="flex items-center gap-2"><CalendarClock size={15} aria-hidden="true" className="text-[#7c3aed]" /><span>{relativeTime(post.createdAt)}</span></p>
          </div>
          <div className="flex items-center gap-3 border-t border-neutral-200 pt-3">
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8430f5]/10 text-xs font-bold text-[#7c3aed]">{getInitials(owner.name)}</span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{owner.name}</p><p className="truncate text-xs text-neutral-600">{owner.department}{owner.year ? ` · Year ${owner.year}` : ''}</p></div>
          </div>
          <span className="flex h-11 w-full items-center justify-center rounded-full border border-neutral-200 text-sm font-semibold text-neutral-950">View details</span>
        </div>
      </Link>
    </li>
  );
}

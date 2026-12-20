import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, MapPin, Search } from 'lucide-react';

export default function LostFoundCard({ post }) {
  const location = useLocation();
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <li>
      <Link to={`/lost-found/${post._id}`} state={{ from: `${location.pathname}${location.search}` }} className="block overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-lg">
        {post.imageUrl && !imageFailed ? <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="aspect-[16/10] w-full object-cover" alt={post.itemName} /> : <div className="flex aspect-[16/10] items-center justify-center bg-accent-600/10"><Search size={42} className="text-accent-700" /></div>}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${post.lostKind === 'LOST' ? 'border border-accent-500 text-accent-700' : 'bg-accent-600 text-white'}`}>{post.lostKind}</span>
            {post.category ? <span className="rounded-full bg-neutral-100 px-3 py-1 text-[11px] font-semibold text-neutral-700">{post.category.replace('_', ' ')}</span> : null}
          </div>
          <h2 className="mt-3 text-lg font-bold">{post.itemName}</h2>
          <div className="mt-3 space-y-2 text-sm text-neutral-600"><p className="flex items-center gap-2"><MapPin size={15} className="text-[#7c3aed]" />{post.place}</p><p className="flex items-center gap-2"><CalendarDays size={15} className="text-[#7c3aed]" /><time dateTime={post.eventDate}>{post.eventDate}</time></p></div>
          <p className="mt-3 text-xs text-neutral-600">{post.owner?.name} · {post.owner?.department} · Year {post.owner?.year}</p>
          <span className="mt-4 flex h-11 w-full items-center justify-center rounded-full border border-neutral-200 text-sm font-semibold text-neutral-950">View details</span>
        </div>
      </Link>
    </li>
  );
}

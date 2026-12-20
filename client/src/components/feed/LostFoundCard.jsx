import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, MapPin, Search } from 'lucide-react';

export default function LostFoundCard({ post }) {
  const location = useLocation();
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <li className="flex">
      <Link to={`/lost-found/${post._id}`} state={{ from: `${location.pathname}${location.search}` }} className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-lg transition-colors duration-200 hover:border-[#8430f5]/50">
        {post.imageUrl && !imageFailed ? <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="h-40 w-full object-cover" alt={post.itemName} /> : <div className="flex h-40 w-full items-center justify-center bg-accent-600/10"><Search size={36} className="text-accent-700" /></div>}
        <div className="flex flex-1 flex-col p-3">
          <div className="flex items-center justify-between gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${post.lostKind === 'LOST' ? 'border border-accent-500 text-accent-700' : 'bg-accent-600 text-white'}`}>{post.lostKind}</span>
            {post.category ? <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-semibold text-neutral-700">{post.category.replace('_', ' ')}</span> : null}
          </div>
          <h2 className="mt-2 truncate text-[15px] font-bold leading-snug">{post.itemName}</h2>
          <div className="mt-1.5 space-y-1 text-xs text-neutral-600">
            <p className="flex items-center gap-1.5 truncate"><MapPin size={13} className="shrink-0 text-[#7c3aed]" /><span className="truncate">{post.place}</span></p>
            <p className="flex items-center gap-1.5 truncate"><CalendarDays size={13} className="shrink-0 text-[#7c3aed]" /><time dateTime={post.eventDate}>{post.eventDate}</time></p>
          </div>
          <p className="mt-1.5 truncate text-[11px] text-neutral-500">{post.owner?.name} · {post.owner?.department} · Year {post.owner?.year}</p>
          <div className="mt-auto pt-3">
            <span className="flex h-9 w-full items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-xs font-semibold text-[#5b21b6] transition-colors duration-150 group-hover:border-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white">View details</span>
          </div>
        </div>
      </Link>
    </li>
  );
}

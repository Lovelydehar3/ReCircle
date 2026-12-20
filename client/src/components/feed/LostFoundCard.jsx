import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function LostFoundCard({ post }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <li>
      <Link to={`/lost-found/${post._id}`} className="block overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-lg">
        {post.imageUrl && !imageFailed ? <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="aspect-[16/8] w-full object-cover" alt={post.itemName} /> : <div className="flex aspect-[16/8] items-center justify-center bg-accent-600/10"><Search size={42} className="text-accent-700" /></div>}
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase ${post.lostKind === 'LOST' ? 'border border-accent-500 text-accent-700' : 'bg-accent-600 text-white'}`}>{post.lostKind}</span>
            <time className="text-xs text-neutral-500" dateTime={post.eventDate}>{post.eventDate}</time>
          </div>
          <h2 className="mt-3 text-lg font-bold">{post.itemName}</h2>
          <p className="mt-1 text-sm text-neutral-600">{post.place}</p>
          <p className="mt-3 text-xs text-neutral-600">{post.owner?.name} · {post.owner?.department} · Year {post.owner?.year}</p>
        </div>
      </Link>
    </li>
  );
}

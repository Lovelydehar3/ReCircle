import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AtSign, HandHeart, Mail, Phone, Tag } from 'lucide-react';
import DeviceArt from '../art/DeviceArt';
import { getInitials, getPostMeta, getPriceDisplay, relativeTime } from '../../lib/postFormat';

const CONTACT_ICONS = {
  instagram: { icon: AtSign, label: 'Instagram' },
  email: { icon: Mail, label: 'Email' },
  phone: { icon: Phone, label: 'Phone' },
};

const PRICE_TONES = {
  free: 'text-emerald-600',
  price: 'text-neutral-950',
  budget: 'text-[#7c3aed]',
  open: 'text-[#7c3aed]',
};

// Instagram-style card: owner row, big image area, then the details.
export default function PostCard({ post }) {
  const location = useLocation();
  const isRequest = post.type === 'REQUEST';
  const price = getPriceDisplay(post);
  const meta = getPostMeta(post);
  const owner = post.owner || {};
  const [imageFailed, setImageFailed] = useState(false);
  const contactMethods = (post.contactMethods || []).filter((method) => CONTACT_ICONS[method]);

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
              className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02] sm:aspect-[16/10]"
              alt={post.title}
            />
          ) : (
            <DeviceArt
              category={post.category}
              className="aspect-[4/3] w-full transition-transform duration-500 group-hover:scale-[1.02] sm:aspect-[16/10]"
            />
          )}
          <span
            className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wider backdrop-blur ${
              isRequest ? 'bg-black/60 text-white' : 'bg-[#8430f5] text-white'
            }`}
          >
            {isRequest ? (
              <HandHeart size={14} aria-hidden="true" />
            ) : (
              <Tag size={14} aria-hidden="true" />
            )}
            {isRequest ? 'Request' : 'Sell'}
          </span>
        </div>

        <div className="space-y-3 px-4 pb-5 pt-4 sm:px-5">
          <div className="flex items-start justify-between gap-4">
            <h3 className="min-w-0 break-words text-lg font-bold leading-snug text-neutral-950">
              {post.title}
            </h3>
            <p
              className={`shrink-0 text-xl font-extrabold tracking-tight ${PRICE_TONES[price.tone]}`}
            >
              {price.text}
            </p>
          </div>

          {post.description ? (
            <p className="line-clamp-2 break-words text-sm leading-relaxed text-neutral-600">
              {post.description}
            </p>
          ) : null}

          <div className="flex items-center justify-between gap-3">
            {meta.length > 0 ? (
              <ul className="flex min-w-0 flex-wrap gap-2" aria-label="Device details">
                {meta.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-xs text-neutral-700"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            ) : (
              <span />
            )}

            {contactMethods.length > 0 ? (
              <ul
                className="flex shrink-0 items-center gap-1.5"
                aria-label={`Contact options: ${contactMethods
                  .map((method) => CONTACT_ICONS[method].label)
                  .join(', ')}`}
              >
                {contactMethods.map((method) => {
                  const { icon: Icon, label } = CONTACT_ICONS[method];
                  return (
                    <li
                      key={method}
                      title={label}
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#8430f5]/10 text-[#7c3aed]"
                    >
                      <Icon size={16} aria-hidden="true" />
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
        </div>
      </Link>
    </li>
  );
}

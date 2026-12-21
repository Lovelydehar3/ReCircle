import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AtSign,
  Check,
  Inbox,
  Mail,
  Phone,
  Pencil,
  RefreshCw,
  X,
} from 'lucide-react';
import DoneForm from '../components/post/DoneForm';
import DeviceArt from '../components/art/DeviceArt';
import {
  BackButton,
  ContactSection,
  DetailImage,
  DetailLayout,
  InfoTileGrid,
  SellerCard,
} from '../components/detail/DetailLayout';
import { getPostById } from '../lib/postsApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { getPriceDisplay } from '../lib/postFormat';

const CONTACT_ICONS = {
  instagram: { icon: AtSign, label: 'Instagram' },
  email: { icon: Mail, label: 'Email' },
  phone: { icon: Phone, label: 'Phone' },
};

const CONTACT_METHODS = ['instagram', 'email', 'phone'];

function contactHref(method, value) {
  if (method === 'instagram') return `https://instagram.com/${value}`;
  if (method === 'email') return `mailto:${value}`;
  return `tel:${value}`;
}

function contactDisplayValue(method, value) {
  if (method === 'instagram') return `@${value}`;
  return value;
}

function DetailSkeleton({ onBack }) {
  return (
    <DetailLayout onBack={onBack}>
      <div className="skeleton aspect-square max-h-[380px] w-full rounded-[24px] motion-safe:animate-shimmer" />
      <div className="flex flex-col gap-4">
        <div className="skeleton h-6 w-1/3 rounded-full motion-safe:animate-shimmer" />
        <div className="skeleton h-8 w-3/4 rounded-lg motion-safe:animate-shimmer" />
        <div className="skeleton h-8 w-1/3 rounded-lg motion-safe:animate-shimmer" />
        <div className="grid grid-cols-2 gap-3">
          <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
          <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
          <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
          <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
        </div>
        <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
      </div>
    </DetailLayout>
  );
}

function NotFoundState({ onBack }) {
  return (
    <section className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
      <BackButton onBack={onBack} />
      <div className="cinematic-card mt-4 rounded-[32px] border-neutral-200 bg-white px-6 py-12 text-center shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-accent-600/35 bg-accent-600/15 text-accent-800 shadow-[0_0_30px_rgb(var(--accent-600-rgb)/0.28)]">
          <Inbox size={28} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">Post not found</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
          This post may have been removed or is no longer available.
        </p>
      </div>
    </section>
  );
}

function ErrorState({ message, onRetry, onBack }) {
  return (
    <section className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
      <BackButton onBack={onBack} />
      <div
        role="alert"
        className="mt-4 rounded-[32px] border border-red-500/25 bg-white px-6 py-12 text-center text-red-300 shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
          <X size={28} aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-neutral-950">Couldn&apos;t load this post</h2>
        <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-neutral-600">
          {message || 'Something went wrong. Check your connection and try again.'}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-6 text-sm font-bold text-white shadow-[0_8px_28px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
        >
          <RefreshCw size={16} aria-hidden="true" />
          Retry
        </button>
      </div>
    </section>
  );
}

function buildInfoTiles(post) {
  const isStudy = post.section === 'STUDY';
  const tiles = [];
  if (post.category) tiles.push({ label: 'Category', value: post.category.replace('_', ' ') });
  if (post.brand) tiles.push({ label: isStudy ? 'Subject / Author' : 'Brand', value: post.brand });
  if (post.model) tiles.push({ label: isStudy ? 'Batch / Semester' : 'Model', value: post.model });
  if (post.condition) tiles.push({ label: 'Condition', value: post.condition.replace('_', ' ') });
  if (typeof post.ageYears === 'number') tiles.push({ label: 'Used for', value: `${post.ageYears} yr` });
  if (post.usageAge) tiles.push({ label: 'Used for', value: post.usageAge });
  if (post.pickupPlace) tiles.push({ label: 'Pickup place', value: post.pickupPlace });
  if (post.accessories) tiles.push({ label: 'Accessories', value: post.accessories });
  if (typeof post.hasBill === 'boolean') tiles.push({ label: 'Bill / Warranty', value: post.hasBill ? 'Available' : 'Not available' });
  if (typeof post.negotiable === 'boolean') tiles.push({ label: 'Negotiable', value: post.negotiable ? 'Yes' : 'No' });
  if (post.subject) tiles.push({ label: 'Subject', value: post.subject });
  if (post.semester) tiles.push({ label: 'Semester', value: post.semester });
  if (post.paperYear) tiles.push({ label: 'Paper year', value: post.paperYear });
  return tiles;
}

export default function PostDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [doneFormFor, setDoneFormFor] = useState(null);
  const [detailImageFailed, setDetailImageFailed] = useState(false);

  const {
    data: post,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ['posts', 'detail', id],
    queryFn: () => getPostById(id),
    retry: (failureCount, queryError) => {
      if (queryError instanceof ApiError && queryError.status >= 400 && queryError.status < 500) return false;
      return failureCount < 1;
    },
  });

  useEffect(() => {
    if (error) toast.error(error.message || 'Could not load this post.');
    // Toast only when a new error arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error]);

  const close = useCallback(() => {
    const fallback = location.state?.from;
    if (fallback && fallback.startsWith('/') && !fallback.startsWith('//')) {
      navigate(fallback);
    } else if (post?.section === 'STUDY') {
      navigate('/study');
    } else {
      navigate('/home');
    }
  }, [location.state?.from, navigate, post?.section]);

  if (isPending) {
    return <DetailSkeleton onBack={close} />;
  }

  if (error || !post) {
    const notFound = error instanceof ApiError && (error.status === 400 || error.status === 404);
    if (notFound) return <NotFoundState onBack={close} />;
    return <ErrorState message={error?.message} onRetry={() => refetch()} onBack={close} />;
  }

  const priceDisplay = getPriceDisplay(post);
  const owner = post.owner || {};
  const isOwner = Boolean(user?._id && owner._id && String(user._id) === String(owner._id));
  const showDoneForm = doneFormFor === post._id;
  const isDone = post.status === 'DONE';
  const contactItems = CONTACT_METHODS.filter((method) => Boolean(post.contact?.[method])).map(
    (method) => {
      const { icon, label } = CONTACT_ICONS[method];
      return {
        key: method,
        icon,
        href: contactHref(method, post.contact[method]),
        text: `${label}: ${contactDisplayValue(method, post.contact[method])}`,
      };
    },
  );
  const hasFooter = contactItems.length > 0 || (isOwner && post.status === 'ACTIVE');

  return (
    <DetailLayout
      onBack={close}
      footer={
        hasFooter ? (
          <div>
            <ContactSection heading="Contact seller" items={contactItems} />

            {isOwner && post.status === 'ACTIVE' ? (
              <div className={contactItems.length > 0 ? 'mt-5 border-t border-neutral-200 pt-5' : ''}>
                <button
                  type="button"
                  onClick={() => navigate(`/post/${post._id}/edit`)}
                  className="mb-3 inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-bold text-neutral-700 hover:bg-neutral-50"
                >
                  <Pencil size={15} aria-hidden="true" /> Edit post
                </button>
                {showDoneForm ? (
                  <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
                    <h2 className="text-sm font-black uppercase tracking-[0.14em] text-accent-800">
                      Mark deal as done
                    </h2>
                    <DoneForm post={post} onCancel={() => setDoneFormFor(null)} />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setDoneFormFor(post._id)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-full border border-accent-600/25 bg-accent-600/10 px-5 text-sm font-bold text-accent-800 transition-all duration-200 hover:border-accent-600/40 hover:bg-accent-700 hover:text-white hover:shadow-[0_0_24px_rgb(var(--accent-600-rgb)/0.3)] active:scale-95 sm:w-auto"
                  >
                    Mark as done
                  </button>
                )}
              </div>
            ) : null}
          </div>
        ) : null
      }
    >
      <DetailImage
        src={post.imageUrl && !detailImageFailed ? post.imageUrl : null}
        alt={post.title}
        onError={() => setDetailImageFailed(true)}
        fallback={<DeviceArt category={post.category} className="h-full w-full" />}
      />

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_0_18px_rgb(var(--accent-600-rgb)/0.35)]">
            {post.type}
          </span>
          {post.category ? (
            <span className="rounded-full border border-accent-400/35 bg-accent-600/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-800">
              {post.category.replace('_', ' ')}
            </span>
          ) : null}
          {isDone ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-400">
              <Check size={12} aria-hidden="true" />
              Done
            </span>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-black leading-tight tracking-tight text-neutral-950 sm:text-3xl">
          {post.title}
        </h1>

        <div className="flex items-baseline gap-2.5">
          <span className="text-[11px] font-bold uppercase leading-none tracking-[0.16em] text-neutral-500">
            {isDone ? 'Status' : post.type === 'REQUEST' ? 'Budget' : 'Price'}
          </span>
          <p
            className={`text-2xl font-black leading-none tracking-tight sm:text-3xl ${
              isDone
                ? 'text-emerald-400'
                : priceDisplay.tone === 'free'
                  ? 'text-emerald-400'
                  : 'text-accent-800'
            }`}
          >
            {isDone ? 'Done' : priceDisplay.text}
          </p>
        </div>

        <InfoTileGrid items={buildInfoTiles(post)} />

        {post.description ? (
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-800">
              About
            </h2>
            <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600">
              {post.description}
            </p>
          </div>
        ) : null}

        <SellerCard name={owner.name} department={owner.department} year={owner.year} />
      </div>
    </DetailLayout>
  );
}

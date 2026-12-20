import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  AtSign,
  ArrowLeft,
  Check,
  Inbox,
  LoaderCircle,
  Mail,
  Phone,
  RefreshCw,
  X,
} from 'lucide-react';
import DoneForm from '../components/post/DoneForm';
import DeviceArt from '../components/art/DeviceArt';
import { getPostById } from '../lib/postsApi';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { getInitials, getPriceDisplay } from '../lib/postFormat';

const CONTACT_ICONS = {
  instagram: { icon: AtSign, label: 'Instagram' },
  email: { icon: Mail, label: 'Email' },
  phone: { icon: Phone, label: 'Phone' },
};

const CONTACT_METHODS = ['instagram', 'email', 'phone'];

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(min-width: 768px)');
    const onChange = (event) => setIsDesktop(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

function DetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true">
      <div className="skeleton h-6 w-1/3 rounded-full" />
      <div className="skeleton h-8 w-2/3 rounded-lg" />
      <div className="skeleton h-4 w-full rounded-md" />
      <div className="skeleton h-4 w-4/5 rounded-md" />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="skeleton h-20 rounded-xl" />
        <div className="skeleton h-20 rounded-xl" />
        <div className="skeleton h-20 rounded-xl" />
        <div className="skeleton h-20 rounded-xl" />
        <div className="skeleton h-20 rounded-xl" />
      </div>
      <div className="skeleton h-24 rounded-2xl" />
    </div>
  );
}

function NotFoundState() {
  return (
    <div className="rounded-[2rem] border border-line bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-600/15 text-accent-400">
        <Inbox size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">Post not found</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        This post may have been removed or is no longer available.
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="rounded-[2rem] border border-danger/30 bg-surface px-6 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/10 text-danger">
        <X size={28} aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-bold text-ink">Couldn&apos;t load this post</h2>
      <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-dim">
        {message || 'Something went wrong. Check your connection and try again.'}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700"
      >
        <RefreshCw size={18} aria-hidden="true" />
        Retry
      </button>
    </div>
  );
}

function contactHref(method, value) {
  if (method === 'instagram') return `https://instagram.com/${value}`;
  if (method === 'email') return `mailto:${value}`;
  return `tel:${value}`;
}

function contactDisplayValue(method, value) {
  if (method === 'instagram') return `@${value}`;
  return value;
}

function LinkishBack({ onBack }) {
  return (
    <button type="button" onClick={onBack} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold text-ink">
      <ArrowLeft size={18} aria-hidden="true" /> Back
    </button>
  );
}

function DetailInfoTiles({ post }) {
  const tiles = [];
  if (post.category) tiles.push(['Category', post.category.replace('_', ' ')]);
  if (post.brand) tiles.push(['Brand', post.brand]);
  if (post.model) tiles.push(['Model', post.model]);
  if (post.condition) tiles.push(['Condition', post.condition.replace('_', ' ')]);
  if (typeof post.ageYears === 'number') tiles.push(['Usage age', `${post.ageYears} yr`]);
  if (post.usageAge) tiles.push(['Usage age', post.usageAge]);
  if (post.pickupPlace) tiles.push(['Pickup place', post.pickupPlace]);
  if (post.accessories) tiles.push(['Accessories', post.accessories]);
  if (typeof post.hasBill === 'boolean') tiles.push(['Bill/Warranty', post.hasBill ? 'Available' : 'Not available']);
  if (typeof post.negotiable === 'boolean') tiles.push(['Negotiable', post.negotiable ? 'Yes' : 'No']);
  if (post.subject) tiles.push(['Subject', post.subject]);
  if (post.semester) tiles.push(['Semester', post.semester]);
  if (post.paperYear) tiles.push(['Paper year', post.paperYear]);
  if (!tiles.length) return null;
  return <div className="mt-6 grid grid-cols-2 gap-3">{tiles.map(([label, value]) => <div key={label} className="rounded-xl border border-line bg-surface-2 p-3"><p className="text-[11px] font-bold uppercase tracking-[0.16em] text-ink-dim">{label}</p><p className="mt-1 text-sm font-semibold text-ink">{value}</p></div>)}</div>;
}

function PosterCard({ post }) {
  const owner = post.owner || {};
  return (
    <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-4">
      <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-600/20 text-xs font-bold text-accent-300">{getInitials(owner.name)}</span>
      <div className="min-w-0"><p className="text-sm font-semibold text-ink">{owner.name || 'Former member'}</p><p className="mt-0.5 text-xs text-ink-dim">{[owner.department, owner.year ? `Year ${owner.year}` : null].filter(Boolean).join(' · ')}</p></div>
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const isDesktop = useIsDesktop();
  const panelRef = useRef(null);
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
    } else {
      navigate('/home');
    }
  }, [location.state?.from, navigate]);

  useEffect(() => {
    if (!isDesktop) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isDesktop]);

  useEffect(() => {
    if (!isDesktop) return undefined;
    const onKeyDown = (event) => {
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isDesktop]);

  if (isPending) {
    return isDesktop ? (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="post-detail-skeleton-title"
          className="flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-line bg-surface shadow-2xl"
        >
          <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
            <h2 id="post-detail-skeleton-title" className="text-lg font-bold uppercase tracking-tight text-ink">
              Post details
            </h2>
            <button type="button" aria-label="Close post" onClick={close} className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-dim transition-colors duration-150 hover:bg-surface hover:text-ink">
              <X size={18} aria-hidden="true" />
            </button>
          </header>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <DetailSkeleton />
          </div>
        </div>
      </div>
    ) : (
      <section className="mx-auto w-full max-w-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <button type="button" onClick={close} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface">
            <ArrowLeft size={18} aria-hidden="true" />
            Back
          </button>
          <h2 className="text-lg font-bold uppercase tracking-tight text-ink">Post details</h2>
          <span aria-hidden="true" />
        </div>
        <div className="px-5 py-5">
          <DetailSkeleton />
        </div>
      </section>
    );
  }

  if (error || !post) {
    const notFound = error instanceof ApiError && (error.status === 400 || error.status === 404);
    if (notFound) {
      return isDesktop ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md rounded-[2rem] border border-line bg-surface p-6 text-center shadow-2xl"
          >
            <NotFoundState />
          </div>
        </div>
      ) : (
        <section className="mx-auto w-full max-w-2xl">
          <NotFoundState />
        </section>
      );
    }
    return isDesktop ? (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
        <div className="w-full max-w-md">
          <ErrorState message={error?.message} onRetry={() => refetch()} />
        </div>
      </div>
    ) : (
      <section className="mx-auto w-full max-w-2xl">
        <ErrorState message={error?.message} onRetry={() => refetch()} />
      </section>
    );
  }

  const priceDisplay = getPriceDisplay(post);
  const owner = post.owner || {};
  const isOwner = Boolean(user?._id && owner._id && String(user._id) === String(owner._id));
  const showDoneForm = doneFormFor === post._id;
  const isDone = post.status === 'DONE';
  const contactEntries = CONTACT_METHODS.filter((method) => Boolean(post.contact?.[method]));
  const primaryMethod = contactEntries[0] || null;
  const primaryContact = primaryMethod
    ? {
        href: contactHref(primaryMethod, post.contact[primaryMethod]),
        label: `${CONTACT_ICONS[primaryMethod].label} ${contactDisplayValue(primaryMethod, post.contact[primaryMethod])}`,
      }
    : null;
  return (
    <section className="mx-auto w-full max-w-6xl">
      <LinkishBack onBack={close} />
      <div className="mt-5 grid gap-6 md:grid-cols-[minmax(0,1.65fr)_minmax(280px,.75fr)]">
        <div className="rounded-[2rem] border border-line bg-surface p-5 sm:p-7">
          {post.imageUrl && !detailImageFailed ? (
            <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={() => setDetailImageFailed(true)} className="aspect-[16/10] w-full rounded-2xl object-cover" alt={post.title} />
          ) : (
            <DeviceArt category={post.category} className="aspect-[16/10] w-full rounded-2xl" />
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-[11px] font-bold uppercase text-ink-dim">{post.type}</span>
            {post.category ? <span className="rounded-full border border-line bg-surface-2 px-3 py-1 text-[11px] font-bold uppercase text-ink-dim">{post.category.replace('_', ' ')}</span> : null}
            {post.status === 'DONE' ? <span className="rounded-full border border-sell/30 bg-sell/10 px-3 py-1 text-[11px] font-bold uppercase text-sell">Done</span> : null}
          </div>
          <h1 className="mt-4 text-2xl font-extrabold uppercase tracking-tight text-ink sm:text-3xl">{post.title}</h1>
          <DetailInfoTiles post={post} />
          {post.description ? <div className="mt-6"><h2 className="text-sm font-bold uppercase tracking-[0.16em] text-ink-dim">About</h2><p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-ink">{post.description}</p></div> : null}
          <PosterCard post={post} />
        </div>
        <aside className="h-fit rounded-[2rem] border border-line bg-surface p-5 md:sticky md:top-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-dim">{post.status === 'DONE' ? 'Status' : post.type === 'REQUEST' ? 'Budget' : 'Price'}</p>
          <p className={`mt-2 text-2xl font-extrabold ${priceDisplay.tone === 'free' ? 'text-sell' : 'text-ink'}`}>{isDone ? 'Done' : priceDisplay.text}</p>
          {primaryContact ? <a href={primaryContact.href} target={primaryContact.href.startsWith('https://') ? '_blank' : undefined} rel={primaryContact.href.startsWith('https://') ? 'noopener noreferrer' : undefined} className="mt-5 flex h-11 w-full items-center justify-center rounded-full bg-accent-600 text-sm font-semibold text-white">Contact</a> : null}
          {isOwner && post.status === 'ACTIVE' ? <div className="mt-5 border-t border-line pt-5">{showDoneForm ? <DoneForm post={post} onCancel={() => setDoneFormFor(null)} /> : <button type="button" onClick={() => setDoneFormFor(post._id)} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white">Mark as done</button>}</div> : null}
        </aside>
      </div>
    </section>
  );
}

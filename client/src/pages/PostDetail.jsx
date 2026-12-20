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
import { CATEGORIES, CONDITIONS } from '../lib/constants';
import { formatINR, getInitials, getPriceDisplay, relativeTime } from '../lib/postFormat';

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
    const from = location.state?.from;
    if (from && from.startsWith('/') && !from.startsWith('//')) {
      navigate(from);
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

  const categoryLabel = CATEGORIES.find((item) => item.value === post.category)?.label || post.category;
  const conditionLabel = CONDITIONS.find((item) => item.value === post.condition)?.label || 'Not specified';
  const ageLabel = typeof post.ageYears === 'number' ? (post.ageYears < 1 ? 'Under 1 yr' : `${post.ageYears} yr`) : 'Not specified';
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
  const tiles = [
    { label: 'Category', value: categoryLabel },
    { label: 'Condition', value: conditionLabel },
    { label: 'Age', value: ageLabel },
    { label: 'Price', value: priceDisplay.text },
    ...(isDone
      ? [{ label: 'Final price', value: formatINR(post.finalPrice ?? post.price) }]
      : []),
    { label: 'Posted by', value: owner.name || 'Former member' },
  ];

  const renderBody = () => (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-dim">
          {post.type}
        </span>
        {post.status === 'DONE' ? (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink-dim">
            Done
          </span>
        ) : null}
        <time dateTime={post.createdAt} className="text-xs text-ink-dim">
          {relativeTime(post.createdAt)}
        </time>
      </div>
      {post.imageUrl && !detailImageFailed ? (
        <img
          src={post.imageUrl}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setDetailImageFailed(true)}
          className="mt-5 aspect-[16/10] w-full rounded-2xl object-cover"
          alt={post.title}
        />
      ) : (
        <DeviceArt category={post.category} className="mt-5 aspect-[16/10] w-full rounded-2xl" />
      )}
      <p className="mt-4 whitespace-pre-line break-words text-base leading-relaxed text-ink">
        {post.description}
      </p>
      {post.brand || post.model ? (
        <p className="mt-2 text-sm text-ink-dim">
          {[post.brand, post.model].filter(Boolean).join(' ')}
        </p>
      ) : null}
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {tiles.map((tile) => (
          <div key={tile.label} className="rounded-xl border border-line bg-surface-2 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">{tile.label}</p>
            <p className="mt-1 text-sm font-semibold text-ink">{tile.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-500/30 bg-accent-600/20 text-xs font-bold text-accent-300"
        >
          {getInitials(owner.name)}
        </span>
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-medium text-ink">{owner.name || 'Former member'}</p>
          <p className="mt-0.5 truncate text-xs text-ink-dim">
            {[owner.department, owner.year ? `Year ${owner.year}` : null].filter(Boolean).join(', ')}
          </p>
        </div>
      </div>
      <div className="mt-6">
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">Contact</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {contactEntries.map((method) => {
            const { icon: Icon, label } = CONTACT_ICONS[method];
            const value = post.contact[method];
            return (
              <a
                key={method}
                href={contactHref(method, value)}
                target={method === 'instagram' ? '_blank' : undefined}
                rel={method === 'instagram' ? 'noopener noreferrer' : undefined}
                className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3 text-left transition-colors duration-150 hover:border-white/25 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
              >
                <Icon size={18} aria-hidden="true" className="shrink-0 text-accent-400" />
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">{label}</span>
                  <span className="block truncate text-sm font-semibold text-ink">{contactDisplayValue(method, value)}</span>
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {isDone ? (
        <div className="mt-6 rounded-2xl border border-sell/30 bg-sell/10 p-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-sell">
            <Check size={14} aria-hidden="true" />
            Deal closed
          </p>
          <div className="mt-3 space-y-1 text-sm text-ink">
            <p>
              Final price:{' '}
              <span className="font-bold">{formatINR(post.finalPrice ?? post.price)}</span>
            </p>
            {post.doneAt ? (
              <p className="text-ink-dim">Marked done {relativeTime(post.doneAt)}</p>
            ) : null}
            {post.counterparty?.name ? (
              <p className="text-ink-dim">
                Tagged student:{' '}
                <span className="font-semibold text-ink">{post.counterparty.name}</span>
              </p>
            ) : (
              <p className="text-ink-dim">No student tagged.</p>
            )}
          </div>
        </div>
      ) : null}

      {isOwner && post.status === 'ACTIVE' ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface-2 p-4">
          {showDoneForm ? (
            <>
              <h3 className="text-sm font-bold uppercase tracking-tight text-ink">Close this deal</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-dim">
                Done posts leave the feed and stay in your history.
              </p>
              <DoneForm post={post} onCancel={() => setDoneFormFor(null)} />
            </>
          ) : (
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-tight text-ink">Owner actions</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-dim">
                  Closed a deal? Mark it done and optionally tag the other student.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDoneFormFor(post._id)}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
              >
                <Check size={18} aria-hidden="true" />
                Mark as done
              </button>
            </div>
          )}
        </div>
      ) : null}
    </>
  );

  const renderPanel = (body, footer) => (
    <div
      ref={panelRef}
      {...(isDesktop ? { role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'post-detail-title' } : {})}
      className="flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] border border-line bg-surface shadow-2xl"
    >
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        {isDesktop ? (
          <h2 id="post-detail-title" className="min-w-0 truncate text-lg font-bold uppercase tracking-tight text-ink">
            {post.title}
          </h2>
        ) : (
          <button type="button" onClick={close} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface">
            <ArrowLeft size={18} aria-hidden="true" />
            Back
          </button>
        )}
        <button type="button" aria-label="Close post" onClick={close} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink-dim transition-colors duration-150 hover:bg-surface hover:text-ink">
          <X size={18} aria-hidden="true" />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{body}</div>
      {footer ? <footer className="border-t border-line p-4">{footer}</footer> : null}
    </div>
  );

  const footer = (
    <>
      <button type="button" onClick={close} className="inline-flex h-11 items-center justify-center rounded-full border border-line bg-surface-2 px-5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface">
        Close
      </button>
      {primaryContact ? (
        <a
          href={primaryContact.href}
          target={primaryContact.href.startsWith('https://') ? '_blank' : undefined}
          rel={primaryContact.href.startsWith('https://') ? 'noopener noreferrer' : undefined}
          className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700"
        >
          {primaryContact.label}
        </a>
      ) : null}
    </>
  );

  if (isDesktop) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
        {renderPanel(renderBody(), footer)}
      </div>
    );
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      {renderPanel(renderBody(), footer)}
    </section>
  );
}

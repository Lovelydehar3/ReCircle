import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { AtSign, Calendar, Check, LoaderCircle, Mail, MapPin, Phone, RefreshCw, Search } from 'lucide-react';
import {
  ContactSection,
  DetailImage,
  DetailLayout,
  InfoTileGrid,
  SellerCard,
} from '../components/detail/DetailLayout';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { fadeUp } from '../lib/motion';
import { getLostFoundById, markLostFoundDone } from '../lib/simpleFeaturesApi';

const SECONDARY_BUTTON =
  'inline-flex h-11 flex-1 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-sm font-bold text-white/85 transition-all duration-200 hover:border-white/25 hover:bg-white/[0.08] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

const PRIMARY_BUTTON =
  'inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-sm font-bold text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] transition-all duration-200 hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

function buildContactItem(contact) {
  const value = String(contact || '').trim();
  if (!value) return [];
  if (value.includes('@') && value.includes('.') && !value.startsWith('@')) {
    return [{ key: 'email', icon: Mail, href: `mailto:${value}`, text: `Email: ${value}` }];
  }
  if (/^\+?[\d\s()-]{7,}$/.test(value)) {
    return [{ key: 'phone', icon: Phone, href: `tel:${value.replace(/\s+/g, '')}`, text: `Phone: ${value}` }];
  }
  if (value.startsWith('@')) {
    const handle = value.slice(1);
    return [{ key: 'instagram', icon: AtSign, href: `https://instagram.com/${handle}`, text: `Instagram: ${value}` }];
  }
  return [{ key: 'contact', icon: Mail, text: value }];
}

export default function LostFoundDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [resolverName, setResolverName] = useState('');
  const [showDone, setShowDone] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const query = useQuery({ queryKey: ['lost-found', 'detail', id], queryFn: () => getLostFoundById(id) });
  const doneMutation = useMutation({
    mutationFn: () => markLostFoundDone(id, resolverName.trim() ? { resolverName: resolverName.trim() } : {}),
  });

  const post = query.data;
  const isOwner = Boolean(post?.owner?._id && user?._id && String(post.owner._id) === String(user._id));
  const goBack = () => navigate(location.state?.from || '/lost-found');

  const done = async () => {
    try {
      await doneMutation.mutateAsync();
      await queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      toast.success('Lost & Found post marked as done');
      navigate('/lost-found');
    } catch (error) {
      toast.error(error.message || 'Could not mark as done');
    }
  };

  if (query.isPending) {
    return (
      <DetailLayout onBack={goBack}>
        <div className="skeleton aspect-square max-h-[380px] w-full rounded-[24px] motion-safe:animate-shimmer" />
        <div className="flex flex-col gap-4">
          <div className="skeleton h-6 w-24 rounded-full motion-safe:animate-shimmer" />
          <div className="skeleton h-8 w-2/3 rounded-lg motion-safe:animate-shimmer" />
          <div className="grid grid-cols-2 gap-3">
            <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
            <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
          </div>
          <div className="skeleton h-16 rounded-2xl motion-safe:animate-shimmer" />
        </div>
      </DetailLayout>
    );
  }

  if (query.isError) {
    return (
      <section className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <div
          role="alert"
          className="rounded-[32px] border border-red-500/25 bg-[#111115]/90 px-6 py-12 text-center text-white shadow-[0_32px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        >
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-500/30 bg-red-500/10 text-red-400">
            <RefreshCw size={26} aria-hidden="true" />
          </span>
          <h2 className="mt-5 text-xl font-black uppercase tracking-tight text-white">Couldn&apos;t load this post</h2>
          <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-white/65">{query.error.message}</p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6366f1] px-6 text-sm font-bold text-white shadow-[0_8px_28px_rgba(124,58,237,0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
          >
            <RefreshCw size={16} aria-hidden="true" /> Retry
          </button>
        </div>
      </section>
    );
  }

  const contactItems = buildContactItem(post.contact);
  const hasFooter = contactItems.length > 0 || (isOwner && post.status === 'ACTIVE');
  const infoItems = [
    { label: 'Place', value: post.place, icon: MapPin },
    { label: 'Date', value: post.eventDate, icon: Calendar },
  ];

  return (
    <DetailLayout
      onBack={goBack}
      footer={
        hasFooter ? (
          <div>
            <ContactSection heading="Contact" items={contactItems} />

            {isOwner && post.status === 'ACTIVE' ? (
              <div className={contactItems.length > 0 ? 'mt-5 border-t border-white/[0.08] pt-5' : ''}>
                {showDone ? (
                  <m.div
                    {...fadeUp}
                    className="space-y-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5"
                  >
                    <label className="block">
                      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
                        Who found / returned it? (optional)
                      </span>
                      <input
                        value={resolverName}
                        onChange={(event) => setResolverName(event.target.value)}
                        maxLength={80}
                        placeholder="Name or email"
                        className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/40 transition-all duration-200 hover:border-white/20 focus:border-[#8b5cf6]/80 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/25"
                      />
                    </label>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setShowDone(false)} className={SECONDARY_BUTTON}>
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={doneMutation.isPending}
                        onClick={done}
                        className={PRIMARY_BUTTON}
                      >
                        {doneMutation.isPending ? (
                          <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
                        ) : (
                          'Mark as done'
                        )}
                      </button>
                    </div>
                  </m.div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDone(true)}
                    className="inline-flex h-11 w-full items-center justify-center rounded-full border border-[#a855f7]/40 bg-[#7c3aed]/15 px-5 text-sm font-bold text-[#e9d5ff] transition-all duration-200 hover:border-[#a855f7] hover:bg-[#7c3aed]/30 hover:text-white hover:shadow-[0_0_24px_rgba(124,58,237,0.3)] active:scale-95 sm:w-auto"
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
        src={post.imageUrl && !imageFailed ? post.imageUrl : null}
        alt={post.itemName}
        onError={() => setImageFailed(true)}
        fallback={
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[radial-gradient(circle_at_30%_20%,rgba(124,58,237,0.4),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(99,102,241,0.3),transparent_55%)] text-[#c4b5fd]">
            <span className="flex h-20 w-20 items-center justify-center rounded-[24px] border border-white/15 bg-white/[0.08] text-white shadow-[0_0_36px_rgba(124,58,237,0.35)] backdrop-blur-xl">
              <Search size={38} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/65">
              Lost &amp; Found item
            </span>
          </div>
        }
      />

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] ${
              post.kind === 'LOST'
                ? 'border border-[#a855f7]/40 bg-[#7c3aed]/15 text-[#e9d5ff]'
                : 'bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-white shadow-[0_0_18px_rgba(124,58,237,0.35)]'
            }`}
          >
            {post.kind}
          </span>
          {post.category ? (
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
              {post.category.replace('_', ' ')}
            </span>
          ) : null}
          {post.status === 'DONE' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-400">
              <Check size={12} aria-hidden="true" />
              Done
            </span>
          ) : null}
        </div>

        <h1 className="break-words text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl">
          {post.itemName}
        </h1>

        <InfoTileGrid items={infoItems} />

        {post.description ? (
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4b5fd]">
              Details
            </h2>
            <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-white/70">
              {post.description}
            </p>
          </div>
        ) : null}

        <SellerCard
          name={post.owner?.name}
          department={post.owner?.department}
          year={post.owner?.year}
        />

        {post.status === 'DONE' ? (
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.08] px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-bold text-emerald-400">
              <Check size={15} aria-hidden="true" /> Resolved
            </p>
            {post.resolverName ? (
              <p className="mt-0.5 text-xs text-emerald-200/80">Resolved by {post.resolverName}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </DetailLayout>
  );
}

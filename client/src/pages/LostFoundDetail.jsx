import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AtSign, Calendar, Check, LoaderCircle, Mail, MapPin, Phone, Search } from 'lucide-react';
import {
  ContactSection,
  DetailImage,
  DetailLayout,
  InfoTileGrid,
  SellerCard,
} from '../components/detail/DetailLayout';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getLostFoundById, markLostFoundDone } from '../lib/simpleFeaturesApi';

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
        <div className="aspect-square max-h-[380px] w-full animate-pulse rounded-xl bg-neutral-200" />
        <div className="flex flex-col gap-4">
          <div className="h-6 w-24 animate-pulse rounded-full bg-neutral-200" />
          <div className="h-8 w-2/3 animate-pulse rounded-lg bg-neutral-200" />
          <div className="grid grid-cols-2 gap-3">
            <div className="h-14 animate-pulse rounded-xl bg-neutral-200" />
            <div className="h-14 animate-pulse rounded-xl bg-neutral-200" />
          </div>
          <div className="h-16 animate-pulse rounded-xl bg-neutral-200" />
        </div>
      </DetailLayout>
    );
  }

  if (query.isError) {
    return (
      <section className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 lg:px-8">
        <p role="alert" className="rounded-3xl border border-red-200 bg-white p-6 text-center text-red-700 shadow-2xl">
          {query.error.message}
        </p>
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
              <div className={contactItems.length > 0 ? 'mt-4 border-t border-neutral-200 pt-4' : ''}>
                {showDone ? (
                  <div className="space-y-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
                    <label className="block text-sm font-semibold text-neutral-950">
                      Who found / returned it? (optional)
                      <input
                        value={resolverName}
                        onChange={(event) => setResolverName(event.target.value)}
                        maxLength={80}
                        placeholder="Name or email"
                        className="mt-1.5 h-10 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 focus:border-[#8430f5] focus:outline-none focus:ring-2 focus:ring-[#8430f5]/30"
                      />
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowDone(false)}
                        className="h-10 flex-1 rounded-full border border-neutral-300 bg-white text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={doneMutation.isPending}
                        onClick={done}
                        className="h-10 flex-1 rounded-full bg-[#8430f5] text-sm font-semibold text-white hover:bg-[#7323dc]"
                      >
                        {doneMutation.isPending ? (
                          <LoaderCircle size={16} className="mx-auto animate-spin" />
                        ) : (
                          'Mark as done'
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowDone(true)}
                    className="inline-flex h-10 w-full items-center justify-center rounded-full border border-[#8430f5] bg-white px-5 text-sm font-semibold text-[#7c3aed] transition-colors duration-150 hover:bg-[#8430f5]/10 sm:w-auto"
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
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#8430f5]/8 text-[#7c3aed]">
            <Search size={44} aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-[0.14em]">
              Lost &amp; Found item
            </span>
          </div>
        }
      />

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] ${
              post.kind === 'LOST'
                ? 'border border-[#8430f5]/40 bg-[#8430f5]/10 text-[#5b21b6]'
                : 'bg-[#8430f5] text-white'
            }`}
          >
            {post.kind}
          </span>
          {post.category ? (
            <span className="rounded-full border border-neutral-200 bg-neutral-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-700">
              {post.category.replace('_', ' ')}
            </span>
          ) : null}
          {post.status === 'DONE' ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.12em] text-emerald-700">
              <Check size={12} aria-hidden="true" />
              Done
            </span>
          ) : null}
        </div>

        <h1 className="break-words text-xl font-extrabold leading-tight tracking-tight text-neutral-950 sm:text-2xl">
          {post.itemName}
        </h1>

        <InfoTileGrid items={infoItems} />

        {post.description ? (
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4c1d95]">
              Details
            </h2>
            <p className="mt-1 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700">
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
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <Check size={15} aria-hidden="true" /> Resolved
            </p>
            {post.resolverName ? (
              <p className="mt-0.5 text-xs text-emerald-800">Resolved by {post.resolverName}</p>
            ) : null}
          </div>
        ) : null}
      </div>
    </DetailLayout>
  );
}

import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, LoaderCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getLostFoundById, markLostFoundDone } from '../lib/simpleFeaturesApi';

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

  if (query.isPending) return <p role="status" className="text-sm text-ink-dim">Loading…</p>;
  if (query.isError) return <p role="alert" className="rounded-2xl border border-danger/30 bg-surface p-5 text-danger">{query.error.message}</p>;

  return (
    <article className="mx-auto w-full max-w-2xl rounded-[2rem] border border-line bg-surface p-5 shadow-2xl sm:p-7">
      <button type="button" onClick={() => navigate(location.state?.from || '/lost-found')} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold"><ArrowLeft size={18} />Back</button>
      {post.imageUrl && !imageFailed ? <img src={post.imageUrl} loading="lazy" referrerPolicy="no-referrer" onError={() => setImageFailed(true)} className="mt-5 aspect-[16/8] w-full rounded-2xl object-cover" alt={post.itemName} /> : <div className="mt-5 flex aspect-[16/8] items-center justify-center rounded-2xl bg-accent-600/10 text-accent-400">Lost &amp; Found item</div>}
      <div className="mt-5">
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] ${post.kind === 'LOST' ? 'border border-accent-500 text-accent-300' : 'bg-accent-600 text-white'}`}>{post.kind}</span>
        <h1 className="mt-3 text-2xl font-extrabold uppercase">{post.itemName}</h1>
        <p className="mt-2 text-sm text-ink-dim">{post.place} · <time dateTime={post.eventDate}>{post.eventDate}</time></p>
        {post.description ? <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">{post.description}</p> : null}
        <p className="mt-5 text-sm text-ink-dim">Posted by <strong className="text-ink">{post.owner?.name}</strong> · {post.owner?.department} · Year {post.owner?.year}</p>
        {post.contact ? <div className="mt-4 rounded-2xl border border-line bg-surface-2 p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">Contact</p><p className="mt-2 break-words text-sm font-semibold">{post.contact}</p></div> : null}
        {post.status === 'DONE' ? (
          <div className="mt-5 rounded-2xl border border-sell/30 bg-sell/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-sell"><Check size={16} />Done</p>
            {post.resolverName ? <p className="mt-2 text-sm">Resolved by {post.resolverName}</p> : null}
          </div>
        ) : null}
      </div>
      {isOwner && post.status === 'ACTIVE' ? (
        <div className="mt-6 rounded-2xl border border-line bg-surface-2 p-4">
          {showDone ? (
            <div className="space-y-3">
              <label className="block text-sm font-semibold">Who found/returned it? (optional)<input value={resolverName} onChange={(event) => setResolverName(event.target.value)} maxLength={80} placeholder="Name or email" className="mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 [color-scheme:light]" /></label>
              <div className="flex gap-2"><button type="button" onClick={() => setShowDone(false)} className="h-11 flex-1 rounded-full border border-line">Cancel</button><button type="button" disabled={doneMutation.isPending} onClick={done} className="h-11 flex-1 rounded-full bg-accent-600 text-sm font-semibold text-white">{doneMutation.isPending ? <LoaderCircle size={16} className="mx-auto animate-spin" /> : 'Mark as done'}</button></div>
            </div>
          ) : (
            <button type="button" onClick={() => setShowDone(true)} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white">Mark as done</button>
          )}
        </div>
      ) : null}
    </article>
  );
}

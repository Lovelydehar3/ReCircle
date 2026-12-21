import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { LoaderCircle } from 'lucide-react';
import {
  authErrorClass,
  authFieldClass,
  authLabelClass,
} from '../auth/formStyles';
import { useToast } from '../../hooks/useToast';
import { ApiError } from '../../lib/api';
import { markPostDone } from '../../lib/postsApi';
import { buildDonePayload, donePostSchema } from '../../lib/postSchemas';

const DONE_FIELDS = new Set(['finalPrice', 'counterpartyEmail']);

const SECONDARY_BUTTON =
  'inline-flex h-11 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 px-5 text-sm font-bold text-neutral-800 transition-all duration-200 hover:border-neutral-300 hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

const SUBMIT_BUTTON =
  'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-5 text-sm font-bold text-white shadow-[0_8px_24px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60';

export default function DoneForm({ post, onCancel }) {
  const toast = useToast();
  const queryClient = useQueryClient();
  const fieldId = useId();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(donePostSchema),
    defaultValues: {
      finalPrice: String(post.price ?? ''),
      counterpartyEmail: '',
    },
    mode: 'onTouched',
  });

  const mutation = useMutation({
    mutationFn: (payload) => markPostDone(post._id, payload),
  });

  const submitting = isSubmitting || mutation.isPending;

  const onSubmit = async (values) => {
    try {
      const updated = await mutation.mutateAsync(buildDonePayload(values));
      queryClient.setQueryData(['posts', 'detail', post._id], updated);
      queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] });
      queryClient.invalidateQueries({ queryKey: ['posts', 'detail', post._id] });
      queryClient.invalidateQueries({ queryKey: ['posts', 'mine'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'history'] });
      queryClient.invalidateQueries({ queryKey: ['users', 'stats'] });
      toast.success('Post marked as done.');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      const issues = error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      for (const issue of issues) {
        if (DONE_FIELDS.has(issue.field)) {
          setError(issue.field, { type: 'server', message: issue.message });
        }
      }
      if (error instanceof ApiError && error.status === 409) {
        // Already closed elsewhere (for example another tab): refresh what the page shows.
        queryClient.invalidateQueries({ queryKey: ['posts', 'detail', post._id] });
        queryClient.invalidateQueries({ queryKey: ['posts', 'feed'] });
        queryClient.invalidateQueries({ queryKey: ['posts', 'mine'] });
        queryClient.invalidateQueries({ queryKey: ['users', 'history'] });
        queryClient.invalidateQueries({ queryKey: ['users', 'stats'] });
      }
      toast.error(message);
    }
  };

  const priceErrorId = `${fieldId}-price-error`;
  const emailErrorId = `${fieldId}-email-error`;

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-4 space-y-4">
      <div>
        <label htmlFor={`${fieldId}-price`} className={authLabelClass}>
          Final price (₹)
        </label>
        <input
          id={`${fieldId}-price`}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={errors.finalPrice ? 'true' : undefined}
          aria-describedby={`${fieldId}-price-hint${errors.finalPrice ? ` ${priceErrorId}` : ''}`}
          className={`${authFieldClass(Boolean(errors.finalPrice))} mt-1.5`}
          {...register('finalPrice')}
        />
        <p id={`${fieldId}-price-hint`} className="mt-1.5 text-xs leading-relaxed text-neutral-500">
          Defaults to the listed price. Enter 0 if you gave it for free.
        </p>
        {errors.finalPrice ? (
          <p id={priceErrorId} role="alert" className={authErrorClass}>
            {errors.finalPrice.message}
          </p>
        ) : null}
      </div>

      <div>
        <label htmlFor={`${fieldId}-email`} className={authLabelClass}>
          Tag the student you dealt with (optional)
        </label>
        <input
          id={`${fieldId}-email`}
          type="email"
          inputMode="email"
          autoComplete="off"
          placeholder="student@example.com"
          aria-invalid={errors.counterpartyEmail ? 'true' : undefined}
          aria-describedby={`${fieldId}-email-hint${errors.counterpartyEmail ? ` ${emailErrorId}` : ''}`}
          className={`${authFieldClass(Boolean(errors.counterpartyEmail))} mt-1.5`}
          {...register('counterpartyEmail')}
        />
        <p id={`${fieldId}-email-hint`} className="mt-1.5 text-xs leading-relaxed text-neutral-500">
          Use the email on their ReCircle account. Only their name shows in history.
        </p>
        {errors.counterpartyEmail ? (
          <p id={emailErrorId} role="alert" className={authErrorClass}>
            {errors.counterpartyEmail.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} disabled={submitting} className={SECONDARY_BUTTON}>
          Cancel
        </button>
        <button type="submit" disabled={submitting} className={SUBMIT_BUTTON}>
          {submitting ? (
            <>
              <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />
              Marking…
            </>
          ) : (
            'Mark as done'
          )}
        </button>
      </div>
    </form>
  );
}

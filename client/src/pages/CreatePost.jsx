import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, CircleAlert, HandHeart, LoaderCircle, Tag } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import {
  authErrorClass,
  authFieldClass,
  authLabelClass,
  authPrimaryButtonClass,
  authTextareaClass,
} from '../components/auth/formStyles';
import { useToast } from '../hooks/useToast';
import { ApiError } from '../lib/api';
import { CATEGORIES, CONDITIONS } from '../lib/constants';
import { createPost } from '../lib/postsApi';
import {
  POST_FORM_DEFAULTS,
  buildPostPayload,
  createPostSchema,
  toFormField,
} from '../lib/postSchemas';

const FORM_FIELDS = new Set([
  'type',
  'title',
  'category',
  'brand',
  'model',
  'ageYears',
  'condition',
  'description',
  'imageUrl',
  'price',
  'instagram',
  'email',
  'phone',
  'contact',
]);

const helperClass = 'mt-1.5 text-xs leading-relaxed text-neutral-600';

function Field({ id, label, hint, error, helper, children }) {
  return (
    <div>
      <label htmlFor={id} className={authLabelClass}>
        {label}
        {hint ? (
          <span className="ml-1.5 font-normal text-neutral-500">{hint}</span>
        ) : null}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? (
        <p id={`${id}-error`} role="alert" className={authErrorClass}>
          {error}
        </p>
      ) : helper ? (
        <p id={`${id}-helper`} className={helperClass}>
          {helper}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id, error, helper) {
  if (error) return `${id}-error`;
  if (helper) return `${id}-helper`;
  return undefined;
}

export default function CreatePost() {
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const baseId = useId();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createPostSchema),
    defaultValues: POST_FORM_DEFAULTS,
    mode: 'onTouched',
  });

  const mutation = useMutation({ mutationFn: createPost });

  const type = useWatch({ control, name: 'type' });
  const isSell = type === 'SELL';
  const descriptionLength = (useWatch({ control, name: 'description' }) || '').length;
  const busy = isSubmitting || mutation.isPending;

  const id = (name) => `${baseId}-${name}`;

  const onSubmit = async (values) => {
    setFormError('');
    clearErrors();
    try {
      await mutation.mutateAsync(buildPostPayload(values));
      toast.success('Post published');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate('/home');
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
      const issues = error instanceof ApiError && Array.isArray(error.errors) ? error.errors : [];
      let hasFieldIssue = false;
      let hasUnmappedIssue = false;
      for (const issue of issues) {
        const field = toFormField(issue.field);
        if (field && FORM_FIELDS.has(field)) {
          setError(field, { type: 'server', message: issue.message });
          hasFieldIssue = true;
        } else {
          hasUnmappedIssue = true;
        }
      }
      if (!hasFieldIssue || hasUnmappedIssue) {
        setFormError(message);
      } else {
        setFormError('Please fix the highlighted fields.');
      }
      toast.error(message);
    }
  };

  const invalid = (name) => (errors[name] ? 'true' : undefined);

  return (
    <section aria-labelledby="create-heading" className="mx-auto w-full max-w-2xl">
      <SectionHeading
        as="h1"
        id="create-heading"
        title="Create a post"
        subtitle="Sell or request a device"
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (formError) setFormError('');
        }}
        noValidate
        className="mt-6 space-y-6 rounded-3xl bg-white p-5 text-neutral-950 shadow-2xl shadow-black/60 [color-scheme:light] sm:p-8"
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm font-medium text-red-700"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <fieldset>
          <legend className={authLabelClass}>I want to</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2 rounded-full border border-neutral-200 bg-neutral-100 p-1">
            {[
              { value: 'SELL', label: 'Sell or donate', icon: Tag },
              { value: 'REQUEST', label: 'Request', icon: HandHeart },
            ].map((option) => (
              <label key={option.value} className="relative block cursor-pointer">
                <input
                  type="radio"
                  value={option.value}
                  className="peer sr-only"
                  {...register('type')}
                />
                <span className="flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold text-neutral-600 transition-colors duration-150 hover:text-neutral-950 peer-checked:bg-[#8430f5] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#8430f5] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
                  <option.icon size={16} aria-hidden="true" />
                  {option.label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Field
          id={id('title')}
          label="Title"
          error={errors.title?.message}
          helper={isSell ? 'The device name, for example Redmi Note 10.' : 'What you are looking for.'}
        >
          <input
            id={id('title')}
            type="text"
            maxLength={80}
            autoComplete="off"
            placeholder={isSell ? 'Redmi Note 10' : 'Laptop charger, 65W Type-C'}
            aria-invalid={invalid('title')}
            aria-describedby={describedBy(id('title'), errors.title, true)}
            className={authFieldClass(Boolean(errors.title))}
            {...register('title')}
          />
        </Field>

        <Field id={id('category')} label="Category" error={errors.category?.message}>
          <div className="relative">
            <select
              id={id('category')}
              aria-invalid={invalid('category')}
              aria-describedby={describedBy(id('category'), errors.category, false)}
              className={`${authFieldClass(Boolean(errors.category))} appearance-none pr-11`}
              {...register('category')}
            >
              <option value="">Select a category</option>
              {CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <ChevronDown
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-neutral-500"
            />
          </div>
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field id={id('brand')} label="Brand" hint="(optional)" error={errors.brand?.message}>
            <input
              id={id('brand')}
              type="text"
              maxLength={40}
              autoComplete="off"
              placeholder="Xiaomi"
              aria-invalid={invalid('brand')}
              aria-describedby={describedBy(id('brand'), errors.brand, false)}
              className={authFieldClass(Boolean(errors.brand))}
              {...register('brand')}
            />
          </Field>
          <Field id={id('model')} label="Model" hint="(optional)" error={errors.model?.message}>
            <input
              id={id('model')}
              type="text"
              maxLength={60}
              autoComplete="off"
              placeholder="Note 10"
              aria-invalid={invalid('model')}
              aria-describedby={describedBy(id('model'), errors.model, false)}
              className={authFieldClass(Boolean(errors.model))}
              {...register('model')}
            />
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            id={id('ageYears')}
            label={isSell ? 'Age (years)' : 'Max age wanted (years)'}
            hint={isSell ? undefined : '(optional)'}
            error={errors.ageYears?.message}
            helper={isSell ? 'Use 0 if it is under a year old.' : undefined}
          >
            <input
              id={id('ageYears')}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={isSell ? '2' : '3'}
              aria-invalid={invalid('ageYears')}
              aria-describedby={describedBy(id('ageYears'), errors.ageYears, isSell)}
              className={authFieldClass(Boolean(errors.ageYears))}
              {...register('ageYears')}
            />
          </Field>

          <Field
            id={id('price')}
            label={isSell ? 'Price (₹)' : 'Budget (₹)'}
            error={errors.price?.message}
            helper={isSell ? '0 = free' : '0 = open budget'}
          >
            <input
              id={id('price')}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              aria-invalid={invalid('price')}
              aria-describedby={describedBy(id('price'), errors.price, true)}
              className={authFieldClass(Boolean(errors.price))}
              {...register('price')}
            />
          </Field>
        </div>

        <fieldset aria-describedby={errors.condition ? id('condition-error') : undefined}>
          <legend className={authLabelClass}>
            Condition
            {isSell ? null : (
              <span className="ml-1.5 font-normal text-neutral-500">(optional)</span>
            )}
          </legend>
          <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(isSell ? CONDITIONS : [{ value: '', label: 'Any' }, ...CONDITIONS]).map((option) => (
              <label key={option.value || 'any'} className="relative block cursor-pointer">
                <input
                  type="radio"
                  value={option.value}
                  aria-invalid={invalid('condition')}
                  className="peer sr-only"
                  {...register('condition')}
                />
                <span className="flex h-11 items-center justify-center rounded-xl border border-neutral-300 bg-white text-sm font-semibold text-neutral-800 transition-colors duration-150 hover:border-neutral-400 hover:text-neutral-950 peer-checked:border-[#8430f5] peer-checked:bg-[#8430f5] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#8430f5] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
                  {option.label}
                </span>
              </label>
            ))}
          </div>
          {errors.condition ? (
            <p id={id('condition-error')} role="alert" className={authErrorClass}>
              {errors.condition.message}
            </p>
          ) : null}
        </fieldset>

        <Field id={id('description')} label="Description" error={errors.description?.message}>
          <textarea
            id={id('description')}
            rows={5}
            maxLength={1000}
            placeholder="Working condition, what is included, any scratches or faults."
            aria-invalid={invalid('description')}
            aria-describedby={describedBy(id('description'), errors.description, false)}
            className={authTextareaClass(Boolean(errors.description))}
            {...register('description')}
          />
          <p className="mt-1.5 text-right text-xs text-neutral-500" aria-hidden="true">
            {descriptionLength}/1000
          </p>
        </Field>

        <Field id={id('imageUrl')} label="Image URL" hint="(optional)" error={errors.imageUrl?.message} helper="Photo ka link paste karo (https)">
          <input
            id={id('imageUrl')}
            type="url"
            maxLength={500}
            autoComplete="off"
            placeholder="https://example.com/photo.jpg"
            aria-invalid={invalid('imageUrl')}
            aria-describedby={describedBy(id('imageUrl'), errors.imageUrl, true)}
            className={authFieldClass(Boolean(errors.imageUrl))}
            {...register('imageUrl')}
          />
        </Field>

        <fieldset
          aria-describedby={`${id('contact-help')}${errors.contact ? ` ${id('contact-error')}` : ''}`}
          className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4 sm:p-5"
        >
          <legend className={`${authLabelClass} rounded-md bg-white px-2`}>
            How should people reach you?
          </legend>
          <p id={id('contact-help')} className="text-sm leading-relaxed text-neutral-600">
            Add at least one. Only logged-in students can see these details.
          </p>

          <Field id={id('instagram')} label="Instagram" hint="(optional)" error={errors.instagram?.message}>
            <input
              id={id('instagram')}
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="@yourhandle"
              aria-invalid={invalid('instagram')}
              aria-describedby={describedBy(id('instagram'), errors.instagram, false)}
              className={authFieldClass(Boolean(errors.instagram))}
              {...register('instagram')}
            />
          </Field>
          <Field id={id('email')} label="Email" hint="(optional)" error={errors.email?.message}>
            <input
              id={id('email')}
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="you@example.com"
              aria-invalid={invalid('email')}
              aria-describedby={describedBy(id('email'), errors.email, false)}
              className={authFieldClass(Boolean(errors.email))}
              {...register('email')}
            />
          </Field>
          <Field id={id('phone')} label="Phone" hint="(optional)" error={errors.phone?.message}>
            <input
              id={id('phone')}
              type="tel"
              autoComplete="tel-national"
              inputMode="numeric"
              maxLength={10}
              placeholder="9876543210"
              aria-invalid={invalid('phone')}
              aria-describedby={describedBy(id('phone'), errors.phone, false)}
              className={authFieldClass(Boolean(errors.phone))}
              {...register('phone')}
            />
          </Field>

          {errors.contact ? (
            <p id={id('contact-error')} role="alert" className={`${authErrorClass} flex items-center gap-2`}>
              <CircleAlert size={16} aria-hidden="true" className="shrink-0" />
              {errors.contact.message}
            </p>
          ) : null}
        </fieldset>

        <button type="submit" className={authPrimaryButtonClass} disabled={busy} aria-busy={busy}>
          {busy ? (
            <>
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
              Publishing…
            </>
          ) : (
            'Publish post'
          )}
        </button>
      </form>
    </section>
  );
}

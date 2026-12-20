import { useEffect, useId, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, HandHeart, LoaderCircle, Tag } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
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
  'section',
  'subject',
  'semester',
  'paperYear',
  'pickupPlace',
  'usageAge',
  'accessories',
  'hasBill',
  'negotiable',
  'imageUrl',
  'instagram',
  'email',
  'phone',
  'contact',
]);

const helperClass = 'mt-1.5 text-xs leading-relaxed text-white/60';

function Field({ id, label, hint, error, helper, children }) {
  return (
    <div>
      <label htmlFor={id} className={authLabelClass}>
        {label}
        {hint ? (
          <span className="ml-1.5 font-normal text-white/50">{hint}</span>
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
  const [searchParams] = useSearchParams();
  const initialSection = searchParams.get('section') === 'STUDY' ? 'STUDY' : 'ELECTRONICS';
  const queryClient = useQueryClient();
  const baseId = useId();
  const [formError, setFormError] = useState('');

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createPostSchema),
    defaultValues: { ...POST_FORM_DEFAULTS, section: initialSection },
    mode: 'onTouched',
  });

  const mutation = useMutation({ mutationFn: createPost });

  const type = useWatch({ control, name: 'type' });
  const section = initialSection;
  const isStudy = section === 'STUDY';
  const studyCategories = CATEGORIES.filter((item) => ['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER', 'OTHER'].includes(item.value));
  const electronicsCategories = CATEGORIES.filter((item) => !['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER'].includes(item.value));
  const selectedCategory = useWatch({ control, name: 'category' }) || '';
  const isSell = type === 'SELL';
  const descriptionLength = (useWatch({ control, name: 'description' }) || '').length;
  const busy = isSubmitting || mutation.isPending;

  useEffect(() => {
    setValue('section', initialSection, { shouldDirty: false, shouldValidate: false });
    setValue('category', '', { shouldDirty: false, shouldValidate: false });
  }, [initialSection, setValue]);

  const id = (name) => `${baseId}-${name}`;

  const onSubmit = async (values) => {
    setFormError('');
    clearErrors();
    try {
      await mutation.mutateAsync(buildPostPayload({ ...values, section: initialSection }));
      toast.success('Post published');
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate(isStudy ? '/study' : '/home');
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
        title={isStudy ? 'Create study post' : 'Create e-waste post'}
        subtitle={
          isStudy
            ? 'Sell, donate or request books & study material'
            : 'Sell, donate or request electronics'
        }
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        onChange={() => {
          if (formError) setFormError('');
        }}
        noValidate
        className="mt-6 space-y-6 rounded-[32px] border border-white/[0.06] bg-[#111115]/90 bg-[radial-gradient(600px_220px_at_0%_0%,rgba(124,58,237,0.13),transparent_70%)] p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
      >
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3 text-sm font-medium text-red-300"
          >
            <CircleAlert size={18} aria-hidden="true" className="mt-0.5 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}

        <fieldset>
          <legend className="sr-only">I want to</legend>
          <div className="grid grid-cols-2 gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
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
                <span className="flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold text-white/60 transition-all duration-200 hover:text-white peer-checked:bg-gradient-to-r peer-checked:from-[#7c3aed] peer-checked:to-[#6366f1] peer-checked:text-white peer-checked:shadow-[0_0_22px_rgba(124,58,237,0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-[#a855f7] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#111115]">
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
          helper={
            isStudy
              ? isSell
                ? 'The item name, for example Engineering Maths book.'
                : 'What book or study item you are looking for.'
              : isSell
                ? 'The device name, for example Redmi Note 10.'
                : 'What you are looking for.'
          }
        >
          <input
            id={id('title')}
            type="text"
            maxLength={80}
            autoComplete="off"
            placeholder={
              isStudy
                ? isSell
                  ? 'Engineering Mathematics Vol. 1'
                  : 'Previous year question papers'
                : isSell
                  ? 'Redmi Note 10'
                  : 'Laptop charger, 65W Type-C'
            }
            aria-invalid={invalid('title')}
            aria-describedby={describedBy(id('title'), errors.title, true)}
            className={authFieldClass(Boolean(errors.title))}
            {...register('title')}
          />
        </Field>

        <Field id={id('category')} label="Category" error={errors.category?.message}>
          <RoundedSelect
            id={id('category')}
            value={selectedCategory}
            onChange={(nextValue) =>
              setValue('category', nextValue, {
                shouldValidate: true,
                shouldDirty: true,
                shouldTouch: true,
              })
            }
            placeholder="Select a category"
            ariaLabel="Category"
            ariaInvalid={invalid('category')}
            ariaDescribedBy={describedBy(id('category'), errors.category, false)}
            hasError={Boolean(errors.category)}
            options={section === 'STUDY' ? studyCategories : electronicsCategories}
            triggerClassName="h-12 text-base"
          />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field
            id={id('brand')}
            label={isStudy ? 'Subject / Author' : 'Brand'}
            hint="(optional)"
            error={errors.brand?.message}
          >
            <input
              id={id('brand')}
              type="text"
              maxLength={40}
              autoComplete="off"
              placeholder={isStudy ? 'e.g. DSA / B.S. Grewal' : 'Xiaomi'}
              aria-invalid={invalid('brand')}
              aria-describedby={describedBy(id('brand'), errors.brand, false)}
              className={authFieldClass(Boolean(errors.brand))}
              {...register('brand')}
            />
          </Field>
          <Field
            id={id('model')}
            label={isStudy ? 'Batch / Semester' : 'Model'}
            hint="(optional)"
            error={errors.model?.message}
          >
            <input
              id={id('model')}
              type="text"
              maxLength={60}
              autoComplete="off"
              placeholder={isStudy ? 'e.g. 2024–28 / Sem 3' : 'Note 10'}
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
            label={isSell ? 'Used for (years)' : 'Max used for (years)'}
            hint={isSell ? undefined : '(optional)'}
            error={errors.ageYears?.message}
            helper={
              isSell
                ? isStudy
                  ? 'Use 0 if latest edition or under a year.'
                  : 'Use 0 if brand new or under a year.'
                : undefined
            }
          >
            <input
              id={id('ageYears')}
              type="text"
              inputMode="decimal"
              autoComplete="off"
              placeholder={isStudy ? (isSell ? '1' : '2') : isSell ? '2' : '3'}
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
              <span className="ml-1.5 font-normal text-white/50">(optional)</span>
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
                <span className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-sm font-semibold text-white/70 transition-all duration-200 hover:border-white/25 hover:text-white peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-[#7c3aed] peer-checked:to-[#6366f1] peer-checked:text-white peer-checked:shadow-[0_0_22px_rgba(124,58,237,0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-[#a855f7] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#111115]">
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
            placeholder={
              isStudy
                ? 'Topics covered, edition, handwritten or printed, any missing pages or highlights.'
                : 'Working condition, what is included, any scratches or faults.'
            }
            aria-invalid={invalid('description')}
            aria-describedby={describedBy(id('description'), errors.description, false)}
            className={authTextareaClass(Boolean(errors.description))}
            {...register('description')}
          />
          <p className="mt-1.5 text-right text-xs text-white/50" aria-hidden="true">
            {descriptionLength}/1000
          </p>
        </Field>

        <details className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5">
          <summary className="cursor-pointer text-sm font-bold text-white/80 transition-colors duration-200 hover:text-white">More details (optional)</summary>
          <div className="mt-4 space-y-5">
            <Field id={id('imageUrl')} label="Image URL" hint="(optional)" error={errors.imageUrl?.message} helper="Photo ka link paste karo (https)">
              <input id={id('imageUrl')} type="url" maxLength={500} autoComplete="off" placeholder="https://example.com/photo.jpg" aria-invalid={invalid('imageUrl')} aria-describedby={describedBy(id('imageUrl'), errors.imageUrl, true)} className={authFieldClass(Boolean(errors.imageUrl))} {...register('imageUrl')} />
            </Field>
            {section === 'STUDY' ? (
              <div className="grid gap-4 sm:grid-cols-3">
                <Field id={id('subject')} label="Subject" hint="(optional)" error={errors.subject?.message}><input id={id('subject')} maxLength={60} className={authFieldClass(Boolean(errors.subject))} {...register('subject')} /></Field>
                <Field id={id('semester')} label="Semester" hint="(optional)" error={errors.semester?.message}><input id={id('semester')} maxLength={20} className={authFieldClass(Boolean(errors.semester))} {...register('semester')} /></Field>
                {selectedCategory === 'PYQ' ? <Field id={id('paperYear')} label="Paper year" hint="(optional)" error={errors.paperYear?.message}><input id={id('paperYear')} maxLength={20} className={authFieldClass(Boolean(errors.paperYear))} {...register('paperYear')} /></Field> : null}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field id={id('pickupPlace')} label="Pickup place" hint="(optional)" error={errors.pickupPlace?.message}><input id={id('pickupPlace')} maxLength={80} className={authFieldClass(Boolean(errors.pickupPlace))} {...register('pickupPlace')} /></Field>
                <Field id={id('usageAge')} label="Usage age" hint="(optional)" error={errors.usageAge?.message}><input id={id('usageAge')} maxLength={40} placeholder="6 months / 2 years" className={authFieldClass(Boolean(errors.usageAge))} {...register('usageAge')} /></Field>
                <Field id={id('accessories')} label="Accessories" hint="(optional)" error={errors.accessories?.message}><input id={id('accessories')} maxLength={120} className={authFieldClass(Boolean(errors.accessories))} {...register('accessories')} /></Field>
                <label className="flex h-11 items-center gap-2 text-sm font-semibold text-white/80"><input type="checkbox" {...register('hasBill')} className="h-4 w-4 accent-[#7c3aed]" />Bill / warranty</label>
                <label className="flex h-11 items-center gap-2 text-sm font-semibold text-white/80"><input type="checkbox" {...register('negotiable')} className="h-4 w-4 accent-[#7c3aed]" />Negotiable</label>
              </div>
            )}
          </div>
        </details>

        <fieldset
          aria-describedby={`${id('contact-help')}${errors.contact ? ` ${id('contact-error')}` : ''}`}
          className="space-y-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5"
        >
          <legend className={`${authLabelClass} rounded-md bg-[#111115] px-2`}>
            How should people reach you?
          </legend>
          <p id={id('contact-help')} className="text-sm leading-relaxed text-white/60">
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

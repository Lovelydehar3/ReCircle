import { useEffect, useId, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CircleAlert, HandHeart, LoaderCircle, Tag } from 'lucide-react';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import ImageUploadField from '../components/ui/ImageUploadField';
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
import { createPost, getPostById, updatePost } from '../lib/postsApi';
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

const helperClass = 'mt-1.5 text-xs leading-relaxed text-neutral-500';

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
  const { id: editId } = useParams();
  const isEditing = Boolean(editId);
  const [searchParams] = useSearchParams();
  const initialSection = searchParams.get('section') === 'STUDY' ? 'STUDY' : 'ELECTRONICS';
  const queryClient = useQueryClient();
  const baseId = useId();
  const [formError, setFormError] = useState('');
  const [isImageUploading, setIsImageUploading] = useState(false);
  const editQuery = useQuery({
    queryKey: ['posts', 'detail', editId],
    queryFn: () => getPostById(editId),
    enabled: isEditing,
  });

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(createPostSchema),
    defaultValues: { ...POST_FORM_DEFAULTS, section: initialSection },
    mode: 'onTouched',
  });

  const mutation = useMutation({
    mutationFn: (payload) => isEditing ? updatePost(editId, payload) : createPost(payload),
  });

  const type = useWatch({ control, name: 'type' });
  const editSection = editQuery.data && ['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER'].includes(editQuery.data.category)
    ? 'STUDY'
    : 'ELECTRONICS';
  const section = isEditing ? editSection : initialSection;
  const isStudy = section === 'STUDY';
  const studyCategories = CATEGORIES.filter((item) => ['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER', 'OTHER'].includes(item.value));
  const electronicsCategories = CATEGORIES.filter((item) => !['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER'].includes(item.value));
  const selectedCategory = useWatch({ control, name: 'category' }) || '';
  const imageUrl = useWatch({ control, name: 'imageUrl' }) || '';
  const isSell = type === 'SELL';
  const descriptionLength = (useWatch({ control, name: 'description' }) || '').length;
  const busy = isSubmitting || mutation.isPending || isImageUploading;

  useEffect(() => {
    if (!isEditing || !editQuery.data) return;
    const post = editQuery.data;
    const postSection = ['ASSIGNMENT', 'BOOKS', 'PYQ', 'DRAFTER'].includes(post.category)
      ? 'STUDY'
      : 'ELECTRONICS';
    reset({
      ...POST_FORM_DEFAULTS,
      type: post.type,
      title: post.title,
      category: post.category,
      brand: post.brand || '',
      model: post.model || '',
      ageYears: post.ageYears === undefined ? '' : String(post.ageYears),
      condition: post.condition || '',
      description: post.description || '',
      section: postSection,
      subject: post.subject || '',
      semester: post.semester || '',
      paperYear: post.paperYear || '',
      pickupPlace: post.pickupPlace || '',
      usageAge: post.usageAge || '',
      accessories: post.accessories || '',
      hasBill: post.hasBill || false,
      negotiable: post.negotiable || false,
      imageUrl: post.imageUrl || '',
      price: post.price === undefined ? '' : String(post.price),
      instagram: post.contact?.instagram || '',
      email: post.contact?.email || '',
      phone: post.contact?.phone || '',
    });
  }, [editId, editQuery.data, isEditing, reset]);

  useEffect(() => {
    if (isEditing) return;
    setValue('section', initialSection, { shouldDirty: false, shouldValidate: false });
    setValue('category', '', { shouldDirty: false, shouldValidate: false });
  }, [initialSection, isEditing, setValue]);

  const id = (name) => `${baseId}-${name}`;

  const onSubmit = async (values) => {
    setFormError('');
    clearErrors();
    try {
      await mutation.mutateAsync(buildPostPayload({ ...values, section }));
      await queryClient.invalidateQueries({ queryKey: ['posts'] });
      toast.success(isEditing ? 'Post updated' : 'Post published');
      navigate(isEditing ? `/post/${editId}` : isStudy ? '/study' : '/home');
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

  if (isEditing && editQuery.isPending) {
    return <p role="status" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-neutral-600">Loading post…</p>;
  }
  if (isEditing && editQuery.isError) {
    return <p role="alert" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-red-600">{editQuery.error.message}</p>;
  }

  return (
    <section aria-labelledby="create-heading" className="mx-auto w-full max-w-2xl">
      <SectionHeading
        as="h1"
        id="create-heading"
        title={isEditing ? (isStudy ? 'Edit study post' : 'Edit e-waste post') : (isStudy ? 'Create study post' : 'Create e-waste post')}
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
        className="mt-6 space-y-6 rounded-[32px] border border-neutral-200 bg-white p-5 text-neutral-950 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8"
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
          <div className="grid grid-cols-2 gap-1 rounded-full border border-neutral-200 bg-neutral-50 p-1">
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
                <span className="flex h-11 items-center justify-center gap-2 rounded-full text-sm font-bold text-neutral-500 transition-all duration-200 hover:text-neutral-950 peer-checked:bg-gradient-to-r peer-checked:from-accent-600 peer-checked:to-alt-500 peer-checked:text-white peer-checked:shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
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
                <span className="flex h-11 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-sm font-semibold text-neutral-600 transition-all duration-200 hover:border-neutral-300 hover:text-neutral-950 peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-accent-600 peer-checked:to-alt-500 peer-checked:text-white peer-checked:shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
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
          <p className="mt-1.5 text-right text-xs text-neutral-500" aria-hidden="true">
            {descriptionLength}/1000
          </p>
        </Field>

        <details className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
          <summary className="cursor-pointer text-sm font-bold text-neutral-700 transition-colors duration-200 hover:text-neutral-950">More details (optional)</summary>
          <div className="mt-4 space-y-5">
            <ImageUploadField
              id={id('imageUrl')}
              value={imageUrl}
              disabled={isSubmitting || mutation.isPending}
              onBusyChange={setIsImageUploading}
              onChange={(nextUrl) => setValue('imageUrl', nextUrl, { shouldDirty: true, shouldValidate: true })}
              label="Image (optional)"
            />
            {errors.imageUrl ? <p role="alert" className={authErrorClass}>{errors.imageUrl.message}</p> : null}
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
                <label className="flex h-11 items-center gap-2 text-sm font-semibold text-neutral-700"><input type="checkbox" {...register('hasBill')} className="h-4 w-4 accent-accent-600" />Bill / warranty</label>
                <label className="flex h-11 items-center gap-2 text-sm font-semibold text-neutral-700"><input type="checkbox" {...register('negotiable')} className="h-4 w-4 accent-accent-600" />Negotiable</label>
              </div>
            )}
          </div>
        </details>

        <fieldset
          aria-describedby={`${id('contact-help')}${errors.contact ? ` ${id('contact-error')}` : ''}`}
          className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5"
        >
          <legend className={`${authLabelClass} rounded-md bg-white px-2`}>
            How should people reach you?
          </legend>
          <p id={id('contact-help')} className="text-sm leading-relaxed text-neutral-500">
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
              {isEditing ? 'Saving…' : 'Publishing…'}
            </>
          ) : (
            isEditing ? 'Save changes' : 'Publish post'
          )}
        </button>
      </form>
    </section>
  );
}

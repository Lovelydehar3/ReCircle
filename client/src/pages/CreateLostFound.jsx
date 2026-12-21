import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import ImageUploadField from '../components/ui/ImageUploadField';
import { errorClass, fieldClass, labelClass, primaryButtonClass } from '../components/auth/formStyles';
import { useToast } from '../hooks/useToast';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';
import { fadeUp } from '../lib/motion';
import { createLostFound, getLostFoundById, updateLostFound } from '../lib/simpleFeaturesApi';

const FORM_PANEL =
  'mt-6 space-y-5 rounded-[32px] border border-neutral-200 bg-white p-5 text-neutral-950 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8';

function parseLegacyContact(contact = '') {
  const value = contact.trim();
  const email = value.replace(/^email:\s*/i, '');
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { contactEmail: email };
  const phone = value.replace(/^phone:\s*/i, '');
  if (/^\+?[\d\s()-]{7,}$/.test(phone) && phone.replace(/\D/g, '').length === 10) {
    return { contactPhone: phone.replace(/\D/g, '') };
  }
  const instagram = value.replace(/^instagram:\s*/i, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '');
  if (/^@?[A-Za-z0-9._]{1,30}$/.test(instagram)) return { contactInstagram: instagram.replace(/^@/, '') };
  return value ? { contact: value } : {};
}

export default function CreateLostFound() {
  const navigate = useNavigate();
  const { id: editId } = useParams();
  const isEditing = Boolean(editId);
  const toast = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({ kind: 'LOST', category: 'OTHER', itemName: '', place: '', eventDate: '', imageUrl: '', description: '', contactEmail: '', contactInstagram: '', contactPhone: '', contact: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [isImageUploading, setIsImageUploading] = useState(false);
  const formErrorRef = useRef(null);
  const formRef = useRef(null);
  const editQuery = useQuery({
    queryKey: ['lost-found', 'detail', editId],
    queryFn: () => getLostFoundById(editId),
    enabled: isEditing,
  });
  const mutation = useMutation({
    mutationFn: (payload) => isEditing ? updateLostFound(editId, payload) : createLostFound(payload),
  });
  const update = (event) => {
    const { name, value } = event.target;
    setValues((old) => ({ ...old, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((old) => {
        const next = { ...old };
        delete next[name];
        return next;
      });
    }
  };

  const focusError = (fieldName = null) => {
    requestAnimationFrame(() => {
      const target = fieldName ? formRef.current?.querySelector(`[name="${fieldName}"]`) : null;
      const el = target || formErrorRef.current;
      if (!el) return;
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      if (typeof el.focus === 'function') el.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    if (!isEditing || !editQuery.data) return;
    const post = editQuery.data;
    // Populate the controlled form once the edit query resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues({
      kind: post.kind || 'LOST',
      category: post.category || 'OTHER',
      itemName: post.itemName || '',
      place: post.place || '',
      eventDate: post.eventDate || '',
      imageUrl: post.imageUrl || '',
      description: post.description || '',
      contactEmail: post.contactEmail || '',
      contactInstagram: post.contactInstagram || '',
      contactPhone: post.contactPhone || '',
      contact: post.contactEmail || post.contactInstagram || post.contactPhone ? '' : (parseLegacyContact(post.contact).contact || ''),
      ...(!post.contactEmail && !post.contactInstagram && !post.contactPhone ? parseLegacyContact(post.contact) : {}),
    });
  }, [editQuery.data, isEditing]);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setFieldErrors({});
    if (values.itemName.trim().length < 3) {
      const msg = 'Item name must be 3–80 characters.';
      setError(msg);
      setFieldErrors({ itemName: msg });
      toast.error(msg);
      return focusError('itemName');
    }
    if (!values.place.trim()) {
      const msg = 'Place is required.';
      setError(msg);
      setFieldErrors({ place: msg });
      toast.error(msg);
      return focusError('place');
    }
    if (!values.eventDate) {
      const msg = 'Date is required.';
      setError(msg);
      setFieldErrors({ eventDate: msg });
      toast.error(msg);
      return focusError('eventDate');
    }
    if (![values.contactEmail, values.contactInstagram, values.contactPhone, values.contact].some((value) => value.trim())) {
      const msg = 'Add an email, Instagram handle or phone number so someone can reach you.';
      setError(msg);
      setFieldErrors({ contactEmail: msg });
      toast.error(msg);
      return focusError('contactEmail');
    }
    const payload = {
      kind: values.kind,
      category: values.category,
      itemName: values.itemName.trim(),
      place: values.place.trim(),
      eventDate: values.eventDate,
      ...(values.contactEmail.trim() ? { contactEmail: values.contactEmail.trim() } : {}),
      ...(values.contactInstagram.trim() ? { contactInstagram: values.contactInstagram.trim() } : {}),
      ...(values.contactPhone.trim() ? { contactPhone: values.contactPhone.trim() } : {}),
      ...(values.contact.trim() ? { contact: values.contact.trim() } : {}),
      ...(values.description.trim() ? { description: values.description.trim() } : {}),
      ...(values.imageUrl.trim() ? { imageUrl: values.imageUrl.trim() } : {}),
    };
    try {
      await mutation.mutateAsync(payload);
      await queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      toast.success(isEditing ? 'Lost & Found post updated' : 'Lost & Found post published');
      navigate(isEditing ? `/lost-found/${editId}` : '/lost-found');
    } catch (err) {
      const nextFieldErrors = {};
      const unmapped = [];
      if (Array.isArray(err?.errors)) {
        for (const issue of err.errors) {
          if (issue?.field) nextFieldErrors[issue.field] = issue.message;
          else if (issue?.message) unmapped.push(issue.message);
        }
      }
      setFieldErrors(nextFieldErrors);
      const summaryDetails = Object.entries(nextFieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .concat(unmapped)
        .join(' · ');
      const message = [err?.message || 'Could not save post', summaryDetails].filter(Boolean).join(' — ');
      setError(message);
      toast.error(message);
      return focusError(Object.keys(nextFieldErrors)[0] || null);
    }
    return undefined;
  };

  const inputClass = `mt-1.5 ${fieldClass(false)}`;
  const textareaClass = `${inputClass} h-auto min-h-32 py-3 leading-relaxed`;
  const busy = mutation.isPending || isImageUploading;

  if (isEditing && editQuery.isPending) {
    return <p role="status" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-neutral-600">Loading Lost & Found post…</p>;
  }
  if (isEditing && editQuery.isError) {
    return <p role="alert" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-red-600">{editQuery.error.message}</p>;
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <SectionHeading as="h1" title={isEditing ? 'Edit Lost & Found post' : 'Create Lost & Found'} subtitle="Report or find an item" />
      <m.form ref={formRef} {...fadeUp} onSubmit={submit} noValidate className={FORM_PANEL}>
        {error ? (
          <p
            ref={formErrorRef}
            tabIndex={-1}
            role="alert"
            className={`${errorClass} mt-0 rounded-xl border border-red-300 bg-red-50 px-3.5 py-3 text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400`}
          >
            {error}
          </p>
        ) : null}
        <fieldset>
          <legend className={labelClass}>Type</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {['LOST', 'FOUND'].map((kind) => (
              <label key={kind} className="cursor-pointer">
                <input type="radio" name="kind" value={kind} checked={values.kind === kind} onChange={update} className="peer sr-only" />
                <span className="flex h-11 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-sm font-bold uppercase tracking-[0.08em] text-neutral-600 transition-all duration-200 hover:border-neutral-300 hover:text-neutral-950 peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-accent-600 peer-checked:to-alt-500 peer-checked:text-white peer-checked:shadow-[0_0_22px_rgb(var(--accent-600-rgb)/0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-accent-400 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-white">
                  {kind}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="block">
          <span className={`${labelClass} mb-1.5 block`}>Category</span>
          <RoundedSelect
            name="category"
            ariaLabel="Category"
            value={values.category}
            onChange={(nextValue) => setValues((old) => ({ ...old, category: nextValue }))}
            options={LOST_FOUND_CATEGORIES}
          />
        </div>
        <label className="block">
          <span className={labelClass}>Item name</span>
          <input name="itemName" value={values.itemName} onChange={update} maxLength={80} placeholder="e.g. Black Dell charger" aria-invalid={fieldErrors.itemName ? 'true' : undefined} className={inputClass} />
          {fieldErrors.itemName ? <p role="alert" className={errorClass}>{fieldErrors.itemName}</p> : null}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Place</span>
            <input name="place" value={values.place} onChange={update} maxLength={80} placeholder="Library, Block C…" aria-invalid={fieldErrors.place ? 'true' : undefined} className={inputClass} />
            {fieldErrors.place ? <p role="alert" className={errorClass}>{fieldErrors.place}</p> : null}
          </label>
          <label className="block">
            <span className={labelClass}>Date</span>
            <input name="eventDate" type="date" value={values.eventDate} onChange={update} aria-invalid={fieldErrors.eventDate ? 'true' : undefined} className={inputClass} />
            {fieldErrors.eventDate ? <p role="alert" className={errorClass}>{fieldErrors.eventDate}</p> : null}
          </label>
        </div>
        <ImageUploadField
          id="lost-found-image"
          value={values.imageUrl}
          disabled={mutation.isPending}
          onBusyChange={setIsImageUploading}
          onChange={(imageUrl) => setValues((old) => ({ ...old, imageUrl }))}
        />
        {fieldErrors.imageUrl ? <p role="alert" className={errorClass}>{fieldErrors.imageUrl}</p> : null}
        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} placeholder="Colour, identifying marks, where it was last seen…" aria-invalid={fieldErrors.description ? 'true' : undefined} className={textareaClass} />
          {fieldErrors.description ? <p role="alert" className={errorClass}>{fieldErrors.description}</p> : null}
        </label>
        <fieldset className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
          <legend className={`${labelClass} rounded-md bg-white px-2`}>Contact methods</legend>
          <p className="text-sm text-neutral-600">Add at least one. These contact actions appear on the detail page.</p>
          <label className="block">
            <span className={labelClass}>Email (optional)</span>
            <input name="contactEmail" type="email" value={values.contactEmail} onChange={update} autoComplete="email" placeholder="you@example.com" aria-invalid={fieldErrors.contactEmail ? 'true' : undefined} className={inputClass} />
            {fieldErrors.contactEmail ? <p role="alert" className={errorClass}>{fieldErrors.contactEmail}</p> : null}
          </label>
          <label className="block">
            <span className={labelClass}>Instagram (optional)</span>
            <input name="contactInstagram" value={values.contactInstagram} onChange={update} autoCapitalize="none" placeholder="@yourhandle" aria-invalid={fieldErrors.contactInstagram ? 'true' : undefined} className={inputClass} />
            {fieldErrors.contactInstagram ? <p role="alert" className={errorClass}>{fieldErrors.contactInstagram}</p> : null}
          </label>
          <label className="block">
            <span className={labelClass}>Phone (optional)</span>
            <input name="contactPhone" type="tel" value={values.contactPhone} onChange={update} inputMode="numeric" maxLength={10} placeholder="9876543210" aria-invalid={fieldErrors.contactPhone ? 'true' : undefined} className={inputClass} />
            {fieldErrors.contactPhone ? <p role="alert" className={errorClass}>{fieldErrors.contactPhone}</p> : null}
          </label>
          {values.contact ? <p className="text-xs text-neutral-500">Legacy contact will be retained: {values.contact}</p> : null}
        </fieldset>
        <button type="submit" disabled={busy} className={`${primaryButtonClass} w-full`}>{busy ? (isImageUploading ? 'Uploading image…' : 'Saving…') : (isEditing ? 'Save changes' : 'Publish post')}</button>
      </m.form>
    </section>
  );
}

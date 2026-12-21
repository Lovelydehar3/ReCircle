import { useEffect, useState } from 'react';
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
  const [isImageUploading, setIsImageUploading] = useState(false);
  const editQuery = useQuery({
    queryKey: ['lost-found', 'detail', editId],
    queryFn: () => getLostFoundById(editId),
    enabled: isEditing,
  });
  const mutation = useMutation({
    mutationFn: (payload) => isEditing ? updateLostFound(editId, payload) : createLostFound(payload),
  });
  const update = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.value }));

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
    if (values.itemName.trim().length < 3) return setError('Item name must be 3–80 characters.');
    if (!values.place.trim()) return setError('Place is required.');
    if (!values.eventDate) return setError('Date is required.');
    if (![values.contactEmail, values.contactInstagram, values.contactPhone, values.contact].some((value) => value.trim())) {
      return setError('Add an email, Instagram handle or phone number so someone can reach you.');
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
      setError(err.message || 'Could not save post');
      toast.error(err.message || 'Could not save post');
    }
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
      <m.form {...fadeUp} onSubmit={submit} noValidate className={FORM_PANEL}>
        {error ? <p role="alert" className={`${errorClass} mt-0 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3`}>{error}</p> : null}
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
          <input name="itemName" value={values.itemName} onChange={update} maxLength={80} placeholder="e.g. Black Dell charger" className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Place</span>
            <input name="place" value={values.place} onChange={update} maxLength={80} placeholder="Library, Block C…" className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Date</span>
            <input name="eventDate" type="date" value={values.eventDate} onChange={update} className={inputClass} />
          </label>
        </div>
        <ImageUploadField
          id="lost-found-image"
          value={values.imageUrl}
          disabled={mutation.isPending}
          onBusyChange={setIsImageUploading}
          onChange={(imageUrl) => setValues((old) => ({ ...old, imageUrl }))}
        />
        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} placeholder="Colour, identifying marks, where it was last seen…" className={textareaClass} />
        </label>
        <fieldset className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
          <legend className={`${labelClass} rounded-md bg-white px-2`}>Contact methods</legend>
          <p className="text-sm text-neutral-600">Add at least one. These contact actions appear on the detail page.</p>
          <label className="block">
            <span className={labelClass}>Email (optional)</span>
            <input name="contactEmail" type="email" value={values.contactEmail} onChange={update} autoComplete="email" placeholder="you@example.com" className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Instagram (optional)</span>
            <input name="contactInstagram" value={values.contactInstagram} onChange={update} autoCapitalize="none" placeholder="@yourhandle" className={inputClass} />
          </label>
          <label className="block">
            <span className={labelClass}>Phone (optional)</span>
            <input name="contactPhone" type="tel" value={values.contactPhone} onChange={update} inputMode="numeric" maxLength={10} placeholder="9876543210" className={inputClass} />
          </label>
          {values.contact ? <p className="text-xs text-neutral-500">Legacy contact will be retained: {values.contact}</p> : null}
        </fieldset>
        <button type="submit" disabled={busy} className={`${primaryButtonClass} w-full`}>{busy ? (isImageUploading ? 'Uploading image…' : 'Saving…') : (isEditing ? 'Save changes' : 'Publish post')}</button>
      </m.form>
    </section>
  );
}

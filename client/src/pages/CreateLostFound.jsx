import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import { useToast } from '../hooks/useToast';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';
import { createLostFound } from '../lib/simpleFeaturesApi';

export default function CreateLostFound() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({ kind: 'LOST', category: 'OTHER', itemName: '', place: '', eventDate: '', imageUrl: '', description: '', contact: '' });
  const [error, setError] = useState('');
  const mutation = useMutation({ mutationFn: createLostFound });
  const update = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (values.itemName.trim().length < 3) return setError('Item name must be 3–80 characters.');
    if (!values.place.trim()) return setError('Place is required.');
    if (!values.eventDate) return setError('Date is required.');
    if (!values.contact.trim()) return setError('Add a contact so someone can reach you.');
    if (values.imageUrl && !/^https:\/\//i.test(values.imageUrl)) return setError('Image URL must start with https://');
    try {
      await mutation.mutateAsync({
        kind: values.kind,
        category: values.category,
        itemName: values.itemName.trim(),
        place: values.place.trim(),
        eventDate: values.eventDate,
        contact: values.contact.trim(),
        ...(values.description.trim() ? { description: values.description.trim() } : {}),
        ...(values.imageUrl.trim() ? { imageUrl: values.imageUrl.trim() } : {}),
      });
      queryClient.invalidateQueries({ queryKey: ['lost-found'] });
      toast.success('Lost & Found post published');
      navigate('/lost-found');
    } catch (err) {
      setError(err.message || 'Could not publish post');
      toast.error(err.message || 'Could not publish post');
    }
  };

  const inputClass = 'mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 [color-scheme:light]';

  return (
    <section className="mx-auto w-full max-w-2xl">
      <SectionHeading as="h1" title="Create Lost & Found" subtitle="Report or find an item" />
      <form onSubmit={submit} noValidate className="mt-6 space-y-5 rounded-3xl bg-white p-5 text-neutral-950 [color-scheme:light] sm:p-8">
        {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <fieldset>
          <legend className="text-xs font-semibold uppercase tracking-[0.16em]">Type</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {['LOST', 'FOUND'].map((kind) => (
              <label key={kind} className="cursor-pointer">
                <input type="radio" name="kind" value={kind} checked={values.kind === kind} onChange={update} className="peer sr-only" />
                <span className="flex h-11 items-center justify-center rounded-full border border-neutral-300 text-sm font-semibold peer-checked:border-accent-600 peer-checked:bg-accent-600 peer-checked:text-white">{kind}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="block text-sm font-semibold">
          <span className="mb-1.5 block">Category</span>
          <RoundedSelect
            name="category"
            ariaLabel="Category"
            value={values.category}
            onChange={(nextValue) => setValues((old) => ({ ...old, category: nextValue }))}
            options={LOST_FOUND_CATEGORIES}
          />
        </div>
        <label className="block text-sm font-semibold">Item name<input name="itemName" value={values.itemName} onChange={update} maxLength={80} className={inputClass} /></label>
        <label className="block text-sm font-semibold">Place<input name="place" value={values.place} onChange={update} maxLength={80} className={inputClass} /></label>
        <label className="block text-sm font-semibold">Date<input name="eventDate" type="date" value={values.eventDate} onChange={update} className={inputClass} /></label>
        <label className="block text-sm font-semibold">Image URL (optional)<span className="ml-1 block text-xs font-normal text-neutral-500">Photo ka link paste karo (https)</span><input name="imageUrl" type="url" value={values.imageUrl} onChange={update} placeholder="https://..." className={inputClass} /></label>
        <label className="block text-sm font-semibold">Description<textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-neutral-950" /></label>
        <label className="block text-sm font-semibold">Your contact<input name="contact" value={values.contact} onChange={update} maxLength={300} placeholder="Email, phone or Instagram" className={inputClass} /></label>
        <button type="submit" disabled={mutation.isPending} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white disabled:opacity-60">{mutation.isPending ? 'Publishing…' : 'Publish post'}</button>
      </form>
    </section>
  );
}

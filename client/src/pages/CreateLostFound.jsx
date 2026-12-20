import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import { errorClass, fieldClass, labelClass, primaryButtonClass } from '../components/auth/formStyles';
import { useToast } from '../hooks/useToast';
import { LOST_FOUND_CATEGORIES } from '../lib/constants';
import { fadeUp } from '../lib/motion';
import { createLostFound } from '../lib/simpleFeaturesApi';

const FORM_PANEL =
  'mt-6 space-y-5 rounded-[32px] border border-white/[0.06] bg-[#111115]/90 bg-[radial-gradient(600px_220px_at_0%_0%,rgba(124,58,237,0.13),transparent_70%)] p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8';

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

  const inputClass = `mt-1.5 ${fieldClass(false)}`;
  const textareaClass = `${inputClass} h-auto min-h-32 py-3 leading-relaxed`;

  return (
    <section className="mx-auto w-full max-w-2xl">
      <SectionHeading as="h1" title="Create Lost & Found" subtitle="Report or find an item" />
      <m.form {...fadeUp} onSubmit={submit} noValidate className={FORM_PANEL}>
        {error ? <p role="alert" className={`${errorClass} mt-0 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3`}>{error}</p> : null}
        <fieldset>
          <legend className={labelClass}>Type</legend>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {['LOST', 'FOUND'].map((kind) => (
              <label key={kind} className="cursor-pointer">
                <input type="radio" name="kind" value={kind} checked={values.kind === kind} onChange={update} className="peer sr-only" />
                <span className="flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-bold uppercase tracking-[0.08em] text-white/65 transition-all duration-200 hover:border-white/25 hover:text-white peer-checked:border-transparent peer-checked:bg-gradient-to-r peer-checked:from-[#7c3aed] peer-checked:to-[#6366f1] peer-checked:text-white peer-checked:shadow-[0_0_22px_rgba(124,58,237,0.35)] peer-focus-visible:ring-2 peer-focus-visible:ring-[#a855f7] peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0d0d0f]">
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
        <label className="block">
          <span className={labelClass}>Image URL (optional)</span>
          <span className="mt-0.5 block text-xs font-normal text-white/50">Photo ka link paste karo (https)</span>
          <input name="imageUrl" type="url" value={values.imageUrl} onChange={update} placeholder="https://..." className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} placeholder="Colour, identifying marks, where it was last seen…" className={textareaClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Your contact</span>
          <input name="contact" value={values.contact} onChange={update} maxLength={300} placeholder="Email, phone or Instagram" className={inputClass} />
        </label>
        <button type="submit" disabled={mutation.isPending} className={`${primaryButtonClass} w-full`}>{mutation.isPending ? 'Publishing…' : 'Publish post'}</button>
      </m.form>
    </section>
  );
}

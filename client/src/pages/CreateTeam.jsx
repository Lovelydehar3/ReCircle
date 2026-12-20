import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import { useToast } from '../hooks/useToast';
import { createTeam } from '../lib/simpleFeaturesApi';

export default function CreateTeam() {
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({ hackathonName: '', eventDate: '', skills: '', spotsNeeded: '2', genderPref: 'ANY', mode: 'ONLINE', description: '' });
  const [error, setError] = useState('');
  const mutation = useMutation({ mutationFn: createTeam });
  const update = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (values.hackathonName.trim().length < 3) return setError('Hackathon name must be 3–80 characters.');
    if (!values.eventDate) return setError('Event date is required.');
    const spotsNeeded = Number(values.spotsNeeded);
    if (!Number.isInteger(spotsNeeded) || spotsNeeded < 1 || spotsNeeded > 10) return setError('Spots must be 1–10.');
    const skillsNeeded = Array.from(new Set(values.skills.split(',').map((skill) => skill.trim()).filter(Boolean).map((skill) => skill.toLowerCase()))).map((key) => values.skills.split(',').map((skill) => skill.trim()).find((skill) => skill.toLowerCase() === key)).filter(Boolean).slice(0, 10);
    try {
      await mutation.mutateAsync({ hackathonName: values.hackathonName.trim(), eventDate: values.eventDate, skillsNeeded, spotsNeeded, genderPref: values.genderPref, mode: values.mode, ...(values.description.trim() ? { description: values.description.trim() } : {}) });
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team post published');
      navigate('/teams');
    } catch (err) {
      setError(err.message || 'Could not publish team post');
      toast.error(err.message || 'Could not publish team post');
    }
  };

  const inputClass = 'mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 [color-scheme:light]';
  return (
    <section className="mx-auto w-full max-w-2xl">
      <SectionHeading as="h1" title="Create Team Post" subtitle="Find hackathon teammates" />
      <form onSubmit={submit} noValidate className="mt-6 space-y-5 rounded-3xl bg-white p-5 text-neutral-950 [color-scheme:light] sm:p-8">
        {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}
        <label className="block text-sm font-semibold">Hackathon name<input name="hackathonName" value={values.hackathonName} onChange={update} maxLength={80} className={inputClass} /></label>
        <label className="block text-sm font-semibold">Event date<input name="eventDate" type="date" value={values.eventDate} onChange={update} className={inputClass} /></label>
        <label className="block text-sm font-semibold">Skills (comma separated)<input name="skills" value={values.skills} onChange={update} placeholder="React, Python, UI/UX" className={inputClass} /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">Spots needed<input name="spotsNeeded" type="number" min="1" max="10" value={values.spotsNeeded} onChange={update} className={inputClass} /></label>
          <div className="block text-sm font-semibold">
            <span className="mb-1.5 block">Preference</span>
            <RoundedSelect
              name="genderPref"
              ariaLabel="Preference"
              value={values.genderPref}
              onChange={(nextValue) => setValues((old) => ({ ...old, genderPref: nextValue }))}
              options={[
                { value: 'ANY', label: 'Any' },
                { value: 'FEMALE', label: 'Female' },
                { value: 'MALE', label: 'Male' },
              ]}
            />
          </div>
        </div>
        <div className="block text-sm font-semibold">
          <span className="mb-1.5 block">Mode</span>
          <RoundedSelect
            name="mode"
            ariaLabel="Mode"
            value={values.mode}
            onChange={(nextValue) => setValues((old) => ({ ...old, mode: nextValue }))}
            options={[
              { value: 'ONLINE', label: 'Online' },
              { value: 'OFFLINE', label: 'Offline' },
              { value: 'HYBRID', label: 'Hybrid' },
            ]}
          />
        </div>
        <label className="block text-sm font-semibold">Description<textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-neutral-950" /></label>
        <button type="submit" disabled={mutation.isPending} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white disabled:opacity-60">{mutation.isPending ? 'Publishing…' : 'Publish team post'}</button>
      </form>
    </section>
  );
}

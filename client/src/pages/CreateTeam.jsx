import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import SectionHeading from '../components/ui/SectionHeading';
import RoundedSelect from '../components/ui/RoundedSelect';
import { errorClass, fieldClass, labelClass, primaryButtonClass } from '../components/auth/formStyles';
import { useToast } from '../hooks/useToast';
import { fadeUp } from '../lib/motion';
import { createTeam, getTeamById, updateTeam } from '../lib/simpleFeaturesApi';

const FORM_PANEL =
  'mt-6 space-y-5 rounded-[32px] border border-neutral-200 bg-white p-5 text-neutral-950 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8';

function formatSubmitError(error) {
  const fieldErrors = Array.isArray(error?.errors)
    ? error.errors.map(({ field, message }) => `${field}: ${message}`).join(' · ')
    : '';
  return [error?.message || 'Could not publish team post', fieldErrors]
    .filter(Boolean)
    .join(' — ');
}

export default function CreateTeam() {
  const navigate = useNavigate();
  const { id: editId } = useParams();
  const isEditing = Boolean(editId);
  const toast = useToast();
  const queryClient = useQueryClient();
  const [values, setValues] = useState({ hackathonName: '', eventDate: '', skills: '', spotsNeeded: '2', genderPref: 'ANY', mode: 'ONLINE', description: '' });
  const [error, setError] = useState('');
  const editQuery = useQuery({
    queryKey: ['teams', 'detail', editId],
    queryFn: () => getTeamById(editId),
    enabled: isEditing,
  });
  const mutation = useMutation({
    mutationFn: (payload) => isEditing ? updateTeam(editId, payload) : createTeam(payload),
  });
  const update = (event) => setValues((old) => ({ ...old, [event.target.name]: event.target.value }));

  useEffect(() => {
    if (!isEditing || !editQuery.data) return;
    const team = editQuery.data;
    // Populate the controlled form once the edit query resolves.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValues({
      hackathonName: team.hackathonName || '',
      eventDate: team.eventDate || '',
      skills: (team.skillsNeeded || []).join(', '),
      spotsNeeded: String(team.spotsNeeded ?? 2),
      genderPref: team.genderPref || 'ANY',
      mode: team.mode || 'ONLINE',
      description: team.description || '',
    });
  }, [editQuery.data, isEditing]);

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
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success(isEditing ? 'Team post updated' : 'Team post published');
      navigate(isEditing ? `/teams/${editId}` : '/teams');
    } catch (err) {
      const message = formatSubmitError(err);
      setError(message);
      toast.error(message);
    }
  };

  const inputClass = `mt-1.5 ${fieldClass(false)}`;
  const textareaClass = `${inputClass} h-auto min-h-32 py-3 leading-relaxed`;

  if (isEditing && editQuery.isPending) {
    return <p role="status" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-neutral-600">Loading team post…</p>;
  }
  if (isEditing && editQuery.isError) {
    return <p role="alert" className="mx-auto w-full max-w-2xl py-10 text-center text-sm text-red-600">{editQuery.error.message}</p>;
  }

  return (
    <section className="mx-auto w-full max-w-2xl">
      <SectionHeading as="h1" title={isEditing ? 'Edit Team Post' : 'Create Team Post'} subtitle="Find hackathon teammates" />
      <m.form {...fadeUp} onSubmit={submit} noValidate className={FORM_PANEL}>
        {error ? <p role="alert" className={`${errorClass} mt-0 rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-3`}>{error}</p> : null}
        <label className="block">
          <span className={labelClass}>Hackathon name</span>
          <input name="hackathonName" value={values.hackathonName} onChange={update} maxLength={80} placeholder="e.g. Smart India Hackathon 2026" className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Event date</span>
          <input name="eventDate" type="date" value={values.eventDate} onChange={update} className={inputClass} />
        </label>
        <label className="block">
          <span className={labelClass}>Skills (comma separated)</span>
          <input name="skills" value={values.skills} onChange={update} placeholder="React, Python, UI/UX" className={inputClass} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Spots needed</span>
            <input name="spotsNeeded" type="number" min="1" max="10" value={values.spotsNeeded} onChange={update} className={inputClass} />
          </label>
          <div className="block">
            <span className={`${labelClass} mb-1.5 block`}>Preference</span>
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
        <div className="block">
          <span className={`${labelClass} mb-1.5 block`}>Mode</span>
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
        <label className="block">
          <span className={labelClass}>Description</span>
          <textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} placeholder="What are you building and who do you need?" className={textareaClass} />
        </label>
        <button type="submit" disabled={mutation.isPending} className={`${primaryButtonClass} w-full`}>{mutation.isPending ? 'Saving…' : (isEditing ? 'Save changes' : 'Publish team post')}</button>
      </m.form>
    </section>
  );
}

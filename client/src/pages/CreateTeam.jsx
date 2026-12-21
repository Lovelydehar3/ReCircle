import { useEffect, useRef, useState } from 'react';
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
  const [fieldErrors, setFieldErrors] = useState({});
  const formErrorRef = useRef(null);
  const formRef = useRef(null);
  const editQuery = useQuery({
    queryKey: ['teams', 'detail', editId],
    queryFn: () => getTeamById(editId),
    enabled: isEditing,
  });
  const mutation = useMutation({
    mutationFn: (payload) => isEditing ? updateTeam(editId, payload) : createTeam(payload),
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
    setFieldErrors({});
    if (values.hackathonName.trim().length < 3) {
      const msg = 'Hackathon name must be 3–80 characters.';
      setError(msg);
      setFieldErrors({ hackathonName: msg });
      toast.error(msg);
      return focusError('hackathonName');
    }
    if (!values.eventDate) {
      const msg = 'Event date is required.';
      setError(msg);
      setFieldErrors({ eventDate: msg });
      toast.error(msg);
      return focusError('eventDate');
    }
    const spotsNeeded = Number(values.spotsNeeded);
    if (!Number.isInteger(spotsNeeded) || spotsNeeded < 1 || spotsNeeded > 10) {
      const msg = 'Spots must be 1–10.';
      setError(msg);
      setFieldErrors({ spotsNeeded: msg });
      toast.error(msg);
      return focusError('spotsNeeded');
    }
    const skillsNeeded = Array.from(new Set(values.skills.split(',').map((skill) => skill.trim()).filter(Boolean).map((skill) => skill.toLowerCase()))).map((key) => values.skills.split(',').map((skill) => skill.trim()).find((skill) => skill.toLowerCase() === key)).filter(Boolean).slice(0, 10);
    try {
      await mutation.mutateAsync({ hackathonName: values.hackathonName.trim(), eventDate: values.eventDate, skillsNeeded, spotsNeeded, genderPref: values.genderPref, mode: values.mode, ...(values.description.trim() ? { description: values.description.trim() } : {}) });
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success(isEditing ? 'Team post updated' : 'Team post published');
      navigate(isEditing ? `/teams/${editId}` : '/teams');
    } catch (err) {
      const nextFieldErrors = {};
      if (Array.isArray(err?.errors)) {
        for (const issue of err.errors) {
          if (issue?.field) nextFieldErrors[issue.field] = issue.message;
        }
      }
      setFieldErrors(nextFieldErrors);
      const message = formatSubmitError(err);
      setError(message);
      toast.error(message);
      return focusError(Object.keys(nextFieldErrors)[0] || null);
    }
    return undefined;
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
        <label className="block">
          <span className={labelClass}>Hackathon name</span>
          <input name="hackathonName" value={values.hackathonName} onChange={update} maxLength={80} placeholder="e.g. Smart India Hackathon 2026" aria-invalid={fieldErrors.hackathonName ? 'true' : undefined} className={inputClass} />
          {fieldErrors.hackathonName ? <p role="alert" className={errorClass}>{fieldErrors.hackathonName}</p> : null}
        </label>
        <label className="block">
          <span className={labelClass}>Event date</span>
          <input name="eventDate" type="date" value={values.eventDate} onChange={update} aria-invalid={fieldErrors.eventDate ? 'true' : undefined} className={inputClass} />
          {fieldErrors.eventDate ? <p role="alert" className={errorClass}>{fieldErrors.eventDate}</p> : null}
        </label>
        <label className="block">
          <span className={labelClass}>Skills (comma separated)</span>
          <input name="skills" value={values.skills} onChange={update} placeholder="React, Python, UI/UX" aria-invalid={fieldErrors.skillsNeeded ? 'true' : undefined} className={inputClass} />
          {fieldErrors.skillsNeeded ? <p role="alert" className={errorClass}>{fieldErrors.skillsNeeded}</p> : null}
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Spots needed</span>
            <input name="spotsNeeded" type="number" min="1" max="10" value={values.spotsNeeded} onChange={update} aria-invalid={fieldErrors.spotsNeeded ? 'true' : undefined} className={inputClass} />
            {fieldErrors.spotsNeeded ? <p role="alert" className={errorClass}>{fieldErrors.spotsNeeded}</p> : null}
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
          <textarea name="description" value={values.description} onChange={update} maxLength={500} rows={4} placeholder="What are you building and who do you need?" aria-invalid={fieldErrors.description ? 'true' : undefined} className={textareaClass} />
          {fieldErrors.description ? <p role="alert" className={errorClass}>{fieldErrors.description}</p> : null}
        </label>
        <button type="submit" disabled={mutation.isPending} className={`${primaryButtonClass} w-full`}>{mutation.isPending ? 'Saving…' : (isEditing ? 'Save changes' : 'Publish team post')}</button>
      </m.form>
    </section>
  );
}

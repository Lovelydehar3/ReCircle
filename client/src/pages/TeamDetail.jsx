import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Check, LoaderCircle, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { applyToTeam, decideTeamRequest, getTeamById, getTeamRequests, markTeamDone } from '../lib/simpleFeaturesApi';

export default function TeamDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [message, setMessage] = useState('');
  const [skills, setSkills] = useState('');
  const [contact, setContact] = useState('');

  const teamQuery = useQuery({ queryKey: ['teams', 'detail', id], queryFn: () => getTeamById(id) });
  const team = teamQuery.data;
  const isOwner = Boolean(team?.owner?._id && user?._id && String(team.owner._id) === String(user._id));
  const requestsQuery = useQuery({ queryKey: ['teams', 'requests', id], queryFn: () => getTeamRequests(id), enabled: isOwner });

  const applyMutation = useMutation({ mutationFn: () => applyToTeam(id, { ...(message.trim() ? { message: message.trim() } : {}), ...(skills.trim() ? { skills: Array.from(new Set(skills.split(',').map((item) => item.trim()).filter(Boolean))).slice(0, 10) } : {}), contact: contact.trim() }) });
  const doneMutation = useMutation({ mutationFn: () => markTeamDone(id) });

  const apply = async () => {
    if (!contact.trim()) return toast.error('Add a contact for the team owner.');
    try {
      await applyMutation.mutateAsync();
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Request sent');
    } catch (error) {
      toast.error(error.message || 'Could not send request');
    }
  };

  const done = async () => {
    try {
      await doneMutation.mutateAsync();
      await queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Team marked as done');
      navigate('/teams');
    } catch (error) {
      toast.error(error.message || 'Could not mark team done');
    }
  };

  const decide = async (requestId, status) => {
    try {
      await decideTeamRequest(id, requestId, status);
      await queryClient.invalidateQueries({ queryKey: ['teams', 'requests', id] });
      await queryClient.invalidateQueries({ queryKey: ['teams', 'detail', id] });
      toast.success(status === 'ACCEPTED' ? 'Request accepted' : 'Request rejected');
    } catch (error) {
      toast.error(error.message || 'Could not update request');
    }
  };

  if (teamQuery.isPending) return <p role="status" className="text-sm text-ink-dim">Loading…</p>;
  if (teamQuery.isError) return <p role="alert" className="rounded-2xl border border-danger/30 bg-surface p-5 text-danger">{teamQuery.error.message}</p>;

  return (
    <article className="mx-auto w-full max-w-2xl rounded-[2rem] border border-line bg-surface p-5 shadow-2xl sm:p-7">
      <button type="button" onClick={() => navigate(location.state?.from || '/teams')} className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold"><ArrowLeft size={18} />Back</button>
      <h1 className="mt-5 text-2xl font-extrabold uppercase">{team.hackathonName}</h1>
      <time dateTime={team.eventDate} className="mt-2 block text-sm text-ink-dim">{team.eventDate}</time>
      {team.description ? <p className="mt-4 whitespace-pre-line text-sm leading-relaxed">{team.description}</p> : null}
      <ul className="mt-4 flex flex-wrap gap-2">{team.skillsNeeded?.map((skillName) => <li key={skillName} className="rounded-full border border-line bg-surface-2 px-3 py-1 text-xs">{skillName}</li>)}</ul>
      <p className="mt-4 text-sm text-ink-dim">{team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}</p>
      <p className="mt-3 text-sm text-ink-dim">Posted by <strong className="text-ink">{team.owner?.name}</strong> · {team.owner?.department} · Year {team.owner?.year}</p>

      {team.ownerContact ? <div className="mt-5 rounded-2xl border border-sell/30 bg-sell/10 p-4"><p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sell">Owner contact</p><p className="mt-2 break-words text-sm font-semibold">{team.ownerContact}</p></div> : null}

      {!isOwner && team.status === 'ACTIVE' ? (
        team.myRequestStatus === 'NONE' ? (
          <div className="mt-6 space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
            <h2 className="text-sm font-bold uppercase">Request to join</h2>
            <label className="block text-sm">Message<textarea value={message} onChange={(event) => setMessage(event.target.value)} maxLength={300} rows={3} className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white p-3 text-neutral-950" /></label>
            <label className="block text-sm">Skills (comma separated)<input value={skills} onChange={(event) => setSkills(event.target.value)} className="mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-neutral-950" /></label>
            <label className="block text-sm">Your contact<input value={contact} onChange={(event) => setContact(event.target.value)} maxLength={300} placeholder="Email, phone or Instagram" className="mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-neutral-950" /></label>
            <button type="button" disabled={applyMutation.isPending} onClick={apply} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white">{applyMutation.isPending ? 'Sending…' : 'Request to join'}</button>
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-line bg-surface-2 p-4"><p className="text-sm font-semibold">Request status: <span className="text-accent-300">{team.myRequestStatus}</span></p></div>
        )
      ) : null}

      {isOwner ? (
        <div className="mt-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Requests</h2>
            {requestsQuery.isPending ? <p className="mt-3 text-sm text-ink-dim">Loading requests…</p> : null}
            {requestsQuery.isError ? <p role="alert" className="mt-3 text-sm text-danger">{requestsQuery.error.message}</p> : null}
            <ul className="mt-3 space-y-3">{(requestsQuery.data || []).map((request) => (
              <li key={request._id} className="rounded-2xl border border-line bg-surface-2 p-4">
                <p className="font-semibold">{request.applicant?.name} · {request.applicant?.department} · Year {request.applicant?.year}</p>
                {request.skills?.length ? <p className="mt-2 text-xs text-ink-dim">Skills: {request.skills.join(', ')}</p> : null}
                {request.message ? <p className="mt-2 text-sm">{request.message}</p> : null}
                <p className="mt-2 break-words text-sm text-accent-300">Contact: {request.contact}</p>
                {request.status === 'PENDING' ? <div className="mt-3 grid grid-cols-2 gap-2"><button type="button" onClick={() => decide(request._id, 'REJECTED')} className="h-11 rounded-full border border-line bg-surface text-sm font-semibold"><X size={16} className="mr-1 inline" />Reject</button><button type="button" onClick={() => decide(request._id, 'ACCEPTED')} className="h-11 rounded-full bg-accent-600 text-sm font-semibold text-white"><Check size={16} className="mr-1 inline" />Accept</button></div> : <p className="mt-3 text-xs font-semibold uppercase text-ink-dim">{request.status}</p>}
              </li>
            ))}</ul>
          </div>
          {team.status === 'ACTIVE' ? <button type="button" disabled={doneMutation.isPending} onClick={done} className="h-11 w-full rounded-full bg-accent-600 text-sm font-semibold text-white">{doneMutation.isPending ? <LoaderCircle size={16} className="mx-auto animate-spin" /> : 'Mark as done'}</button> : <p className="rounded-2xl border border-sell/30 bg-sell/10 p-4 text-sm font-semibold text-sell">Team marked done</p>}
        </div>
      ) : null}
    </article>
  );
}

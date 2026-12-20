import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Calendar, Check, LoaderCircle, Users, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { getInitials } from '../lib/postFormat';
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

  const applyMutation = useMutation({
    mutationFn: () =>
      applyToTeam(id, {
        ...(message.trim() ? { message: message.trim() } : {}),
        ...(skills.trim()
          ? {
              skills: Array.from(
                new Set(skills.split(',').map((item) => item.trim()).filter(Boolean)),
              ).slice(0, 10),
            }
          : {}),
        contact: contact.trim(),
      }),
  });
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

  if (teamQuery.isPending) {
    return (
      <section className="mx-auto w-full max-w-3xl">
        <div className="h-11 w-24 animate-pulse rounded-full bg-surface-2" />
        <div className="mt-5 h-72 animate-pulse rounded-3xl bg-white p-8" />
      </section>
    );
  }

  if (teamQuery.isError) {
    return (
      <section className="mx-auto w-full max-w-2xl">
        <p role="alert" className="rounded-3xl border border-red-200 bg-white p-6 text-center text-red-700 shadow-2xl">
          {teamQuery.error.message}
        </p>
      </section>
    );
  }

  const inputClass =
    'mt-1.5 h-11 w-full rounded-xl border border-neutral-300 bg-white px-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-[#8430f5] focus:outline-none focus:ring-2 focus:ring-[#8430f5]/30';

  return (
    <section className="mx-auto w-full max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(location.state?.from || '/teams')}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-line bg-surface-2 px-4 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-surface"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Back
      </button>

      <article className="mt-5 rounded-3xl bg-white p-5 text-neutral-950 shadow-2xl shadow-black/40 [color-scheme:light] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#8430f5] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-white">
                {team.mode}
              </span>
              <span className="rounded-full border border-[#8430f5]/35 bg-[#8430f5]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#5b21b6]">
                {team.spotsNeeded} spot{team.spotsNeeded === 1 ? '' : 's'}
              </span>
              <span className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-700">
                Pref: {team.genderPref}
              </span>
            </div>
            <h1 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
              {team.hackathonName}
            </h1>
            <time dateTime={team.eventDate} className="mt-2 inline-flex items-center gap-1.5 text-sm text-neutral-600">
              <Calendar size={14} aria-hidden="true" className="text-[#7c3aed]" />
              {team.eventDate}
            </time>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#8430f5]/10 text-[#7c3aed]">
            <Users size={22} aria-hidden="true" />
          </span>
        </div>

        {team.description ? (
          <p className="mt-5 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-700">
            {team.description}
          </p>
        ) : null}

        {team.skillsNeeded?.length ? (
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#4c1d95]">
              Skills needed
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {team.skillsNeeded.map((skillName) => (
                <li
                  key={skillName}
                  className="rounded-full border border-[#8430f5]/30 bg-[#8430f5]/10 px-3 py-1 text-xs font-semibold text-[#5b21b6]"
                >
                  {skillName}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#8430f5]/12 text-xs font-bold text-[#7c3aed]"
          >
            {getInitials(team.owner?.name || '')}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-neutral-950">{team.owner?.name}</p>
            <p className="mt-0.5 truncate text-xs text-neutral-600">
              {[team.owner?.department, team.owner?.year ? `Year ${team.owner.year}` : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        {team.ownerContact ? (
          <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-700">
              Owner contact
            </p>
            <p className="mt-1.5 break-words text-sm font-semibold text-neutral-950">
              {team.ownerContact}
            </p>
          </div>
        ) : null}

        {!isOwner && team.status === 'ACTIVE' ? (
          team.myRequestStatus === 'NONE' ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5">
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#4c1d95]">
                Request to join
              </h2>
              <label className="block text-sm font-semibold text-neutral-900">
                Message
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={300}
                  rows={3}
                  placeholder="Briefly introduce yourself and what you can build."
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white p-3 text-sm text-neutral-950 placeholder:text-neutral-400 focus:border-[#8430f5] focus:outline-none focus:ring-2 focus:ring-[#8430f5]/30"
                />
              </label>
              <label className="block text-sm font-semibold text-neutral-900">
                Skills (comma separated)
                <input
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="React, Node.js, UI/UX"
                  className={inputClass}
                />
              </label>
              <label className="block text-sm font-semibold text-neutral-900">
                Your contact
                <input
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  maxLength={300}
                  placeholder="Email, phone or Instagram"
                  className={inputClass}
                />
              </label>
              <button
                type="button"
                disabled={applyMutation.isPending}
                onClick={apply}
                className="h-11 w-full rounded-full bg-[#8430f5] text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#7323dc] disabled:opacity-60"
              >
                {applyMutation.isPending ? 'Sending…' : 'Request to join'}
              </button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-purple-200 bg-purple-50 p-4">
              <p className="text-sm font-semibold text-[#4c1d95]">
                Request status: <span className="text-[#7c3aed]">{team.myRequestStatus}</span>
              </p>
            </div>
          )
        ) : null}

        {isOwner ? (
          <div className="mt-6 space-y-4 border-t border-neutral-200 pt-6">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#4c1d95]">
                Requests
              </h2>
              {requestsQuery.isPending ? (
                <p className="mt-3 text-sm text-neutral-600">Loading requests…</p>
              ) : null}
              {requestsQuery.isError ? (
                <p role="alert" className="mt-3 text-sm text-red-600">{requestsQuery.error.message}</p>
              ) : null}
              {!requestsQuery.isPending && (requestsQuery.data || []).length === 0 ? (
                <p className="mt-2 text-sm text-neutral-600">No join requests yet.</p>
              ) : null}
              <ul className="mt-3 space-y-3">
                {(requestsQuery.data || []).map((request) => (
                  <li key={request._id} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                    <p className="font-semibold text-neutral-950">
                      {request.applicant?.name} · {request.applicant?.department} · Year {request.applicant?.year}
                    </p>
                    {request.skills?.length ? (
                      <p className="mt-1.5 text-xs text-neutral-600">
                        Skills: {request.skills.join(', ')}
                      </p>
                    ) : null}
                    {request.message ? (
                      <p className="mt-2 text-sm text-neutral-700">{request.message}</p>
                    ) : null}
                    <p className="mt-2 break-words text-sm font-semibold text-[#7c3aed]">
                      Contact: {request.contact}
                    </p>
                    {request.status === 'PENDING' ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'REJECTED')}
                          className="h-11 rounded-full border border-neutral-300 bg-white text-sm font-semibold text-neutral-800 hover:bg-neutral-100"
                        >
                          <X size={16} className="mr-1 inline" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'ACCEPTED')}
                          className="h-11 rounded-full bg-[#8430f5] text-sm font-semibold text-white hover:bg-[#7323dc]"
                        >
                          <Check size={16} className="mr-1 inline" /> Accept
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 text-xs font-semibold uppercase text-neutral-500">
                        {request.status}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {team.status === 'ACTIVE' ? (
              <button
                type="button"
                disabled={doneMutation.isPending}
                onClick={done}
                className="h-11 w-full rounded-full bg-[#8430f5] text-sm font-semibold text-white hover:bg-[#7323dc]"
              >
                {doneMutation.isPending ? (
                  <LoaderCircle size={16} className="mx-auto animate-spin" />
                ) : (
                  'Mark as done'
                )}
              </button>
            ) : (
              <p className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-700">
                Team marked done
              </p>
            )}
          </div>
        ) : null}
      </article>
    </section>
  );
}

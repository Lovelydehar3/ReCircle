import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { ArrowLeft, Calendar, Check, LoaderCircle, Users, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { fadeUp } from '../lib/motion';
import { getInitials } from '../lib/postFormat';
import { applyToTeam, decideTeamRequest, getTeamById, getTeamRequests, markTeamDone } from '../lib/simpleFeaturesApi';

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-white/40 [color-scheme:dark] transition-all duration-200 hover:border-white/20 focus:border-[#8b5cf6]/80 focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/25';

const PANEL_CLASS = 'rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4 sm:p-5';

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
        <div className="skeleton h-11 w-24 rounded-full motion-safe:animate-shimmer" />
        <div className="skeleton mt-5 h-72 rounded-[32px] motion-safe:animate-shimmer" />
      </section>
    );
  }

  if (teamQuery.isError) {
    return (
      <section className="mx-auto w-full max-w-2xl">
        <p
          role="alert"
          className="rounded-[32px] border border-red-500/25 bg-[#111115]/90 p-6 text-center text-sm font-medium text-red-300 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
        >
          {teamQuery.error.message}
        </p>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl">
      <button
        type="button"
        onClick={() => navigate(location.state?.from || '/teams')}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 text-xs font-bold uppercase tracking-[0.12em] text-white/75 backdrop-blur-xl transition-all duration-200 hover:border-[#7c3aed]/50 hover:bg-[#7c3aed]/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] active:scale-95"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>

      <m.article
        {...fadeUp}
        className="cinematic-card mt-5 rounded-[32px] border-white/[0.06] bg-[#111111] bg-[radial-gradient(640px_260px_at_0%_0%,rgba(124,58,237,0.14),transparent_70%)] p-5 text-white sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6366f1] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_0_18px_rgba(124,58,237,0.35)]">
                {team.mode}
              </span>
              <span className="rounded-full border border-[#a855f7]/35 bg-[#7c3aed]/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd]">
                {team.spotsNeeded} spot{team.spotsNeeded === 1 ? '' : 's'}
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                Pref: {team.genderPref}
              </span>
            </div>
            <h1 className="mt-4 break-words text-2xl font-black tracking-tight text-white sm:text-3xl">
              {team.hackathonName}
            </h1>
            <time dateTime={team.eventDate} className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/60">
              <Calendar size={14} aria-hidden="true" className="text-[#a855f7]" />
              {team.eventDate}
            </time>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#7c3aed]/35 bg-[#7c3aed]/15 text-[#c4b5fd] shadow-[0_0_26px_rgba(124,58,237,0.28)]">
            <Users size={22} aria-hidden="true" />
          </span>
        </div>

        {team.description ? (
          <p className="mt-5 whitespace-pre-line break-words text-sm leading-relaxed text-white/70">
            {team.description}
          </p>
        ) : null}

        {team.skillsNeeded?.length ? (
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#c4b5fd]">
              Skills needed
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {team.skillsNeeded.map((skillName) => (
                <li
                  key={skillName}
                  className="rounded-full border border-[#7c3aed]/25 bg-[#7c3aed]/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#c4b5fd]"
                >
                  {skillName}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3.5">
          <span
            aria-hidden="true"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#7c3aed]/35 bg-gradient-to-br from-[#7c3aed]/30 to-[#6366f1]/15 text-xs font-bold text-[#e9d5ff]"
          >
            {getInitials(team.owner?.name || '')}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{team.owner?.name}</p>
            <p className="mt-0.5 truncate text-xs text-white/60">
              {[team.owner?.department, team.owner?.year ? `Year ${team.owner.year}` : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        {team.ownerContact ? (
          <div className="mt-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.08] p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-400">
              Owner contact
            </p>
            <p className="mt-1.5 break-words text-sm font-semibold text-white">
              {team.ownerContact}
            </p>
          </div>
        ) : null}

        {!isOwner && team.status === 'ACTIVE' ? (
          team.myRequestStatus === 'NONE' ? (
            <div className={`mt-6 space-y-4 ${PANEL_CLASS}`}>
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[#c4b5fd]">
                Request to join
              </h2>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">Message</span>
                <textarea
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  maxLength={300}
                  rows={3}
                  placeholder="Briefly introduce yourself and what you can build."
                  className={`${INPUT_CLASS} h-auto min-h-24 py-3 leading-relaxed`}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">Skills (comma separated)</span>
                <input
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="React, Node.js, UI/UX"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">Your contact</span>
                <input
                  value={contact}
                  onChange={(event) => setContact(event.target.value)}
                  maxLength={300}
                  placeholder="Email, phone or Instagram"
                  className={INPUT_CLASS}
                />
              </label>
              <button
                type="button"
                disabled={applyMutation.isPending}
                onClick={apply}
                className="btn-primary h-12 w-full"
              >
                {applyMutation.isPending ? 'Sending…' : 'Request to join'}
              </button>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-[#a855f7]/30 bg-[#7c3aed]/10 p-4">
              <p className="text-sm font-semibold text-[#e9d5ff]">
                Request status: <span className="text-[#c4b5fd]">{team.myRequestStatus}</span>
              </p>
            </div>
          )
        ) : null}

        {isOwner ? (
          <div className="mt-6 space-y-4 border-t border-white/[0.08] pt-6">
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-[#c4b5fd]">
                Requests
              </h2>
              {requestsQuery.isPending ? (
                <p className="mt-3 text-sm text-white/60">Loading requests…</p>
              ) : null}
              {requestsQuery.isError ? (
                <p role="alert" className="mt-3 text-sm text-red-400">{requestsQuery.error.message}</p>
              ) : null}
              {!requestsQuery.isPending && (requestsQuery.data || []).length === 0 ? (
                <p className="mt-2 text-sm text-white/60">No join requests yet.</p>
              ) : null}
              <ul className="mt-3 space-y-3">
                {(requestsQuery.data || []).map((request) => (
                  <li key={request._id} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                    <p className="font-bold text-white">
                      {request.applicant?.name} · {request.applicant?.department} · Year {request.applicant?.year}
                    </p>
                    {request.skills?.length ? (
                      <p className="mt-1.5 text-xs text-white/60">
                        Skills: {request.skills.join(', ')}
                      </p>
                    ) : null}
                    {request.message ? (
                      <p className="mt-2 text-sm text-white/70">{request.message}</p>
                    ) : null}
                    <p className="mt-2 break-words text-sm font-semibold text-[#c4b5fd]">
                      Contact: {request.contact}
                    </p>
                    {request.status === 'PENDING' ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'REJECTED')}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] text-xs font-bold uppercase tracking-[0.08em] text-white/80 transition-all duration-200 hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-300 active:scale-95"
                        >
                          <X size={15} aria-hidden="true" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'ACCEPTED')}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6366f1] text-xs font-bold uppercase tracking-[0.08em] text-white shadow-[0_6px_20px_rgba(124,58,237,0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
                        >
                          <Check size={15} aria-hidden="true" /> Accept
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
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
                className="btn-primary h-12 w-full"
              >
                {doneMutation.isPending ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  'Mark as done'
                )}
              </button>
            ) : (
              <p className="flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-400">
                <Check size={16} aria-hidden="true" /> Team marked done
              </p>
            )}
          </div>
        ) : null}
      </m.article>
    </section>
  );
}

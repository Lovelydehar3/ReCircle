import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { m } from 'framer-motion';
import { ArrowLeft, Calendar, Check, LoaderCircle, Mail, Pencil, Users, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { fadeUp } from '../lib/motion';
import { getInitials } from '../lib/postFormat';
import { ContactSection } from '../components/detail/DetailLayout';
import { applyToTeam, decideTeamRequest, getTeamById, getTeamRequests, markTeamDone } from '../lib/simpleFeaturesApi';

const INPUT_CLASS =
  'mt-1.5 h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 text-sm text-neutral-950 placeholder:text-neutral-400  transition-all duration-200 hover:border-neutral-300 focus:border-accent-500/80 focus:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-accent-600/25';

const PANEL_CLASS = 'rounded-2xl border border-neutral-200 bg-neutral-50 p-4 sm:p-5';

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
          className="rounded-[32px] border border-red-500/25 bg-white p-6 text-center text-sm font-medium text-red-300 shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl"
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
        className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-neutral-50 px-4 text-xs font-bold uppercase tracking-[0.12em] text-neutral-700 backdrop-blur-xl transition-all duration-200 hover:border-accent-600/50 hover:bg-accent-600/10 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95"
      >
        <ArrowLeft size={16} aria-hidden="true" /> Back
      </button>

      <m.article
        {...fadeUp}
        className="cinematic-card mt-5 rounded-[32px] border-neutral-200 bg-white p-5 text-neutral-950 sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-[0_0_18px_rgb(var(--accent-600-rgb)/0.35)]">
                {team.mode}
              </span>
              <span className="rounded-full border border-accent-400/35 bg-accent-600/12 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-accent-800">
                {team.spotsNeeded} spot{team.spotsNeeded === 1 ? '' : 's'}
              </span>
              <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-600">
                Pref: {team.genderPref}
              </span>
            </div>
            <h1 className="mt-4 break-words text-2xl font-black tracking-tight text-neutral-950 sm:text-3xl">
              {team.hackathonName}
            </h1>
            <time dateTime={team.eventDate} className="mt-2 inline-flex items-center gap-1.5 text-sm text-neutral-500">
              <Calendar size={14} aria-hidden="true" className="text-accent-600" />
              {team.eventDate}
            </time>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-accent-600/35 bg-accent-600/15 text-accent-800 shadow-[0_0_26px_rgb(var(--accent-600-rgb)/0.28)]">
            <Users size={22} aria-hidden="true" />
          </span>
        </div>

        {team.description ? (
          <p className="mt-5 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-600">
            {team.description}
          </p>
        ) : null}

        {team.skillsNeeded?.length ? (
          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-accent-800">
              Skills needed
            </p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {team.skillsNeeded.map((skillName) => (
                <li
                  key={skillName}
                  className="rounded-full border border-accent-600/25 bg-accent-600/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-accent-800"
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
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-accent-600/35 bg-gradient-to-br from-accent-600/30 to-alt-500/15 text-xs font-bold text-accent-800"
          >
            {getInitials(team.owner?.name || '')}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-neutral-950">{team.owner?.name}</p>
            <p className="mt-0.5 truncate text-xs text-neutral-500">
              {[team.owner?.department, team.owner?.year ? `Year ${team.owner.year}` : null]
                .filter(Boolean)
                .join(' · ')}
            </p>
          </div>
        </div>

        {team.ownerContact ? (
          <div className="mt-5">
            <ContactSection
              heading="Owner contact"
              items={[{
                key: 'owner-email',
                icon: Mail,
                href: `mailto:${team.ownerContact}`,
                text: `Email: ${team.ownerContact}`,
              }]}
            />
          </div>
        ) : null}

        {!isOwner && team.status === 'ACTIVE' ? (
          team.myRequestStatus === 'NONE' ? (
            <div className={`mt-6 space-y-4 ${PANEL_CLASS}`}>
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-accent-800">
                Request to join
              </h2>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-600">Message</span>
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
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-600">Skills (comma separated)</span>
                <input
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="React, Node.js, UI/UX"
                  className={INPUT_CLASS}
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-600">Your contact</span>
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
            <div className="mt-6 rounded-2xl border border-accent-400/30 bg-accent-600/10 p-4">
              <p className="text-sm font-semibold text-accent-800">
                Request status: <span className="text-accent-800">{team.myRequestStatus}</span>
              </p>
            </div>
          )
        ) : null}

        {isOwner ? (
          <div className="mt-6 space-y-4 border-t border-neutral-200 pt-6">
            {team.status === 'ACTIVE' ? (
              <button
                type="button"
                onClick={() => navigate(`/teams/${id}/edit`)}
                className="inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 text-sm font-bold text-neutral-700 hover:bg-neutral-50"
              >
                <Pencil size={15} aria-hidden="true" /> Edit team
              </button>
            ) : null}
            <div>
              <h2 className="text-sm font-black uppercase tracking-[0.14em] text-accent-800">
                Requests
              </h2>
              {requestsQuery.isPending ? (
                <p className="mt-3 text-sm text-neutral-500">Loading requests…</p>
              ) : null}
              {requestsQuery.isError ? (
                <p role="alert" className="mt-3 text-sm text-red-400">{requestsQuery.error.message}</p>
              ) : null}
              {!requestsQuery.isPending && (requestsQuery.data || []).length === 0 ? (
                <p className="mt-2 text-sm text-neutral-500">No join requests yet.</p>
              ) : null}
              <ul className="mt-3 space-y-3">
                {(requestsQuery.data || []).map((request) => (
                  <li key={request._id} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                    <p className="font-bold text-neutral-950">
                      {request.applicant?.name} · {request.applicant?.department} · Year {request.applicant?.year}
                    </p>
                    {request.skills?.length ? (
                      <p className="mt-1.5 text-xs text-neutral-500">
                        Skills: {request.skills.join(', ')}
                      </p>
                    ) : null}
                    {request.message ? (
                      <p className="mt-2 text-sm text-neutral-600">{request.message}</p>
                    ) : null}

                    {request.status === 'PENDING' ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'REJECTED')}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-neutral-300 bg-neutral-50 text-xs font-bold uppercase tracking-[0.08em] text-neutral-700 transition-all duration-200 hover:border-red-400/50 hover:bg-red-500/10 hover:text-red-300 active:scale-95"
                        >
                          <X size={15} aria-hidden="true" /> Reject
                        </button>
                        <button
                          type="button"
                          onClick={() => decide(request._id, 'ACCEPTED')}
                          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 text-xs font-bold uppercase tracking-[0.08em] text-white shadow-[0_6px_20px_rgb(var(--accent-600-rgb)/0.3)] transition-all duration-200 hover:brightness-110 active:scale-95"
                        >
                          <Check size={15} aria-hidden="true" /> Accept
                        </button>
                      </div>
                    ) : (
                      <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-500">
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

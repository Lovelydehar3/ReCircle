import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import { m } from 'framer-motion';
import { cardReveal, cardRevealTransition } from '../../lib/motion';

export default function TeamCard({ team, index = 0 }) {
  const location = useLocation();
  const spots = team.spotsNeeded || 1;
  const progress = Math.min(100, ((team.acceptedCount || 0) / spots) * 100);

  return (
    <m.li {...cardReveal} transition={cardRevealTransition(index)} className="flex h-full">
      <Link
        to={`/teams/${team._id}`}
        state={{ from: `${location.pathname}${location.search}` }}
        className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-white/5 bg-[#111111] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7]"
      >
        <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-[#0a0a0c]">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(124,58,237,0.45),transparent_55%),radial-gradient(circle_at_80%_80%,rgba(99,102,241,0.35),transparent_55%)] transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <span
            aria-hidden="true"
            className="absolute -left-10 top-4 h-32 w-32 rounded-full bg-[#7c3aed]/35 blur-3xl"
          />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-white/15 bg-white/[0.08] text-white shadow-[0_0_40px_rgba(124,58,237,0.4)] backdrop-blur-xl transition-transform duration-500 group-hover:scale-110">
            <Users size={38} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent"
          />
          <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
            {team.mode}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5 md:p-8">
          <h2 className="truncate text-base font-bold leading-snug tracking-tight text-white transition-colors duration-200 group-hover:text-[#c4b5fd] sm:text-lg">
            {team.hackathonName}
          </h2>
          <time
            dateTime={team.eventDate}
            className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white/60"
          >
            <CalendarDays size={13} aria-hidden="true" className="text-[#a855f7]" />
            {team.eventDate}
          </time>

          {team.skillsNeeded?.length ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {team.skillsNeeded.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-[#7c3aed]/25 bg-[#7c3aed]/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#c4b5fd]"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-3 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-white/60">
            {team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7c3aed] to-[#6366f1] shadow-[0_0_12px_rgba(124,58,237,0.6)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 truncate text-[11px] text-white/60">
            {team.owner?.name} · {team.owner?.department} · Year {team.owner?.year}
          </p>

          <div className="mt-auto pt-4">
            <span className="flex h-11 w-full items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-xs font-bold uppercase tracking-[0.14em] text-white transition-all duration-300 group-hover:border-transparent group-hover:bg-gradient-to-r group-hover:from-[#7c3aed] group-hover:to-[#6366f1] group-hover:shadow-[0_0_28px_rgba(124,58,237,0.45)]">
              View details
            </span>
          </div>
        </div>
      </Link>
    </m.li>
  );
}

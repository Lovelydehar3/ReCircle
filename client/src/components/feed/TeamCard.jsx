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
        className="cinematic-card group flex h-full w-full flex-col overflow-hidden rounded-[28px] border-neutral-200 bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400"
      >
        <div className="relative flex aspect-video items-center justify-center overflow-hidden bg-neutral-50">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(var(--accent-600-rgb)/0.45),transparent_55%),radial-gradient(circle_at_80%_80%,rgb(var(--alt-500-rgb)/0.35),transparent_55%)] transition-transform duration-700 ease-out group-hover:scale-110"
          />
          <span
            aria-hidden="true"
            className="absolute -left-10 top-4 h-32 w-32 rounded-full bg-accent-600/35 blur-3xl"
          />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-[24px] border border-neutral-300 bg-neutral-100 text-neutral-950 shadow-[0_0_40px_rgb(var(--accent-600-rgb)/0.4)] backdrop-blur-xl transition-transform duration-500 group-hover:scale-110">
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
          <h2 className="truncate text-base font-bold leading-snug tracking-tight text-neutral-950 transition-colors duration-200 group-hover:text-accent-600 sm:text-lg">
            {team.hackathonName}
          </h2>
          <time
            dateTime={team.eventDate}
            className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-neutral-500"
          >
            <CalendarDays size={13} aria-hidden="true" className="text-accent-800" />
            {team.eventDate}
          </time>

          {team.skillsNeeded?.length ? (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {team.skillsNeeded.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full border border-accent-600/25 bg-accent-600/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-accent-800"
                >
                  {skill}
                </li>
              ))}
            </ul>
          ) : null}

          <p className="mt-3 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.08em] text-neutral-500">
            {team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}
          </p>
          <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-neutral-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-600 to-alt-500 shadow-[0_0_12px_rgb(var(--accent-600-rgb)/0.6)]"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-3 truncate text-[11px] text-neutral-500">
            {team.owner?.name} · {team.owner?.department} · Year {team.owner?.year}
          </p>

          <div className="mt-auto pt-4">
            <span className="flex h-11 w-full items-center justify-center rounded-full border border-accent-600/25 bg-accent-600/10 text-xs font-bold uppercase tracking-[0.14em] text-accent-800 transition-all duration-300 group-hover:border-transparent group-hover:bg-accent-700 group-hover:text-white group-hover:shadow-[0_0_28px_rgb(var(--accent-600-rgb)/0.35)]">
              View details
            </span>
          </div>
        </div>
      </Link>
    </m.li>
  );
}

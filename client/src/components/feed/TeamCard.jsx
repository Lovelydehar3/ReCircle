import { Link, useLocation } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';

export default function TeamCard({ team }) {
  const location = useLocation();
  return (
    <li>
      <Link to={`/teams/${team._id}`} state={{ from: `${location.pathname}${location.search}` }} className="group block overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-lg transition-colors duration-200 hover:border-[#8430f5]/50">
        <div className="flex aspect-[16/10] items-center justify-center bg-accent-600/10"><Users size={48} className="text-accent-700" /></div>
        <div className="p-5"><div className="flex items-start justify-between gap-3">
          <div><h2 className="text-lg font-bold">{team.hackathonName}</h2><time dateTime={team.eventDate} className="mt-1 flex items-center gap-2 text-sm text-neutral-600"><CalendarDays size={15} className="text-[#7c3aed]" />{team.eventDate}</time></div>
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-600/10 text-accent-700"><Users size={18} /></span>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2">{team.skillsNeeded?.map((skill) => <li key={skill} className="rounded-full border border-neutral-200 bg-neutral-100 px-3 py-1 text-xs">{skill}</li>)}</ul>
        <p className="mt-4 text-sm text-neutral-700">{team.spotsNeeded} spot(s) · Preference: {team.genderPref} · {team.mode}</p>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-200"><div className="h-full rounded-full bg-[#8430f5]" style={{ width: `${Math.min(100, (team.acceptedCount || 0) / team.spotsNeeded * 100)}%` }} /></div>
        <p className="mt-3 text-xs text-neutral-600">{team.owner?.name} · {team.owner?.department} · Year {team.owner?.year}</p>
        <span className="mt-4 flex h-11 w-full items-center justify-center rounded-full border border-[#8430f5]/25 bg-[#8430f5]/10 text-sm font-semibold text-[#5b21b6] transition-colors duration-150 group-hover:border-[#6d28d9] group-hover:bg-[#6d28d9] group-hover:text-white">View details</span>
        </div>
      </Link>
    </li>
  );
}

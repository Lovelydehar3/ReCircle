import { Link, NavLink } from 'react-router-dom';
import { LogOut, Recycle, Search, Users } from 'lucide-react';
import IconButton from '../ui/IconButton';

export default function MobileTopBar({ onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050505]/75 shadow-[0_12px_45px_-24px_rgba(124,58,237,0.6)] backdrop-blur-2xl md:hidden">
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <Link
          to="/home"
          className="group flex min-w-0 items-center gap-2.5 rounded-xl"
          aria-label="ReCircle home"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#7c3aed] shadow-[0_0_22px_rgba(124,58,237,0.45)] transition-transform duration-300 group-hover:scale-110">
            <Recycle size={20} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="truncate text-lg font-black uppercase leading-none tracking-[0.05em] text-white">
            ReCircle
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5">
          <NavLink
            to="/lost-found"
            aria-label="Lost & Found"
            title="Lost & Found"
            className={({ isActive }) =>
              `flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                isActive
                  ? 'border-[#a855f7]/45 bg-[#7c3aed]/25 text-[#e9d5ff] shadow-[0_0_18px_rgba(124,58,237,0.25)]'
                  : 'border-white/[0.08] bg-white/[0.04] text-white/60 hover:border-[#7c3aed]/40 hover:text-[#c4b5fd]'
              }`
            }
          >
            <Search size={18} aria-hidden="true" />
          </NavLink>
          <NavLink
            to="/teams"
            aria-label="Teams"
            title="Teams"
            className={({ isActive }) =>
              `flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7] ${
                isActive
                  ? 'border-[#a855f7]/45 bg-[#7c3aed]/25 text-[#e9d5ff] shadow-[0_0_18px_rgba(124,58,237,0.25)]'
                  : 'border-white/[0.08] bg-white/[0.04] text-white/60 hover:border-[#7c3aed]/40 hover:text-[#c4b5fd]'
              }`
            }
          >
            <Users size={18} aria-hidden="true" />
          </NavLink>
          <IconButton label="Log out" size="lg" onClick={onLogout}>
            <LogOut size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

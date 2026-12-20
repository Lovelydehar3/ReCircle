import { Link, NavLink } from 'react-router-dom';
import { LogOut, Recycle, Search, Users } from 'lucide-react';
import IconButton from '../ui/IconButton';

export default function MobileTopBar({ onLogout }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/80 backdrop-blur md:hidden">
      <div className="flex h-16 items-center justify-between gap-2 px-4">
        <Link to="/home" className="flex min-w-0 items-center gap-2 rounded-xl" aria-label="ReCircle home">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-accent-600">
            <Recycle size={20} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="truncate text-base font-extrabold uppercase leading-none tracking-tight text-ink">
            ReCircle
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1">
          <NavLink
            to="/lost-found"
            aria-label="Lost & Found"
            title="Lost & Found"
            className={({ isActive }) =>
              `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
                isActive
                  ? 'bg-accent-600/25 text-accent-300 ring-1 ring-accent-500/50'
                  : 'bg-accent-600/15 text-accent-400 hover:bg-accent-600/25 hover:text-accent-300'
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
              `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 ${
                isActive
                  ? 'bg-accent-600/25 text-accent-300 ring-1 ring-accent-500/50'
                  : 'bg-accent-600/15 text-accent-400 hover:bg-accent-600/25 hover:text-accent-300'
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

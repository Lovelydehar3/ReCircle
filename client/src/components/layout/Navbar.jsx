import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  LogOut,
  Recycle,
  BookOpen,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import IconButton from '../ui/IconButton';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/study', label: 'Study', icon: BookOpen },
  { to: '/lost-found', label: 'Lost & Found', icon: Search },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

function getInitials(name = '') {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || '?'
  );
}

export default function Navbar({ user, onLogout }) {
  const location = useLocation();
  const createTo = location.pathname.startsWith('/study')
    ? '/create?section=STUDY'
    : location.pathname.startsWith('/lost-found')
    ? '/create/lost-found'
    : location.pathname.startsWith('/teams')
      ? '/create/team'
      : '/create';
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'ADMIN');

  return (
    <header className="sticky top-0 z-40 hidden border-b border-line bg-canvas/80 backdrop-blur md:block">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Link to="/home" className="flex shrink-0 items-center gap-2.5 rounded-xl" aria-label="ReCircle home">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-accent-600">
              <Recycle size={20} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-lg font-extrabold uppercase leading-none tracking-tight text-ink">
              ReCircle
            </span>
          </Link>
        </div>

        <nav aria-label="Primary" className="flex items-center justify-center gap-1">
          {items.slice(0, 1).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              title={item.label}
              className={({ isActive }) =>
                `relative flex h-16 items-center gap-2 px-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    size={20}
                    aria-hidden="true"
                    className={isActive ? 'text-accent-400' : undefined}
                  />
                  <span className={isActive ? undefined : 'sr-only'}>{item.label}</span>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-500"
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
          <NavLink
            to={createTo}
            title="Create"
            aria-label="Create post"
            className={({ isActive }) =>
              `relative flex h-16 items-center gap-2 px-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Recycle size={20} aria-hidden="true" className={isActive ? 'text-accent-400' : undefined} />
                {isActive ? (
                  <>
                    <span>Create</span>
                    <span aria-hidden="true" className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-500" />
                  </>
                ) : (
                  <span className="sr-only">Create</span>
                )}
              </>
            )}
          </NavLink>
          {items.slice(1).map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              title={item.label}
              className={({ isActive }) =>
                `relative flex h-16 items-center gap-2 px-2.5 text-sm font-medium transition-colors duration-150 ${
                  isActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    size={20}
                    aria-hidden="true"
                    className={isActive ? 'text-accent-400' : undefined}
                  />
                  <span className={isActive ? undefined : 'sr-only'}>{item.label}</span>
                  {isActive ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-500"
                    />
                  ) : null}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-500/30 bg-accent-600/20 text-xs font-bold uppercase tracking-wide text-accent-300">
            {getInitials(user?.name)}
          </span>
          <div className="hidden max-w-[150px] leading-tight lg:block">
            <p className="truncate text-sm font-medium text-ink">{user?.name}</p>
            <p className="mt-0.5 truncate text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim">
              {user?.role === 'ADMIN' ? 'Admin' : `Student · Year ${user?.year}`}
            </p>
          </div>
          <IconButton label="Log out" variant="ghost" onClick={onLogout}>
            <LogOut size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

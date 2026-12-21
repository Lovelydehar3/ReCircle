import { Fragment } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  LogOut,
  Recycle,
  BookOpen,
  Search,
  Shield,
  Users,
} from 'lucide-react';
import IconButton from '../ui/IconButton';
import CreateMenu from './CreateMenu';

const NAV_ITEMS = [
  { to: '/home', label: 'E-waste', icon: Recycle },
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
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'ADMIN');

  return (
    <header className="sticky top-0 z-40 hidden border-b border-white/[0.08] bg-[#050505]/70 shadow-[0_12px_45px_-24px_rgb(var(--accent-600-rgb)/0.6)] backdrop-blur-2xl md:block">
      <div className="mx-auto grid h-16 max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Link
            to="/home"
            className="group flex shrink-0 items-center gap-2.5 rounded-xl"
            aria-label="ReCircle home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-accent-600 shadow-[0_0_24px_rgb(var(--accent-600-rgb)/0.45)] transition-transform duration-300 group-hover:scale-110">
              <Recycle size={20} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-lg font-black uppercase leading-none tracking-[0.05em] text-white">
              ReCircle
            </span>
          </Link>
        </div>

        <nav aria-label="Primary" className="flex items-center justify-center gap-1">
          {items.map((item) => (
            <Fragment key={item.to}>
              {item.to === '/dashboard' ? <CreateMenu placement="down" /> : null}
              <NavLink
                to={item.to}
                end
                title={item.label}
                className={({ isActive }) =>
                  `group relative flex h-16 items-center gap-2 px-3 text-sm font-semibold transition-colors duration-200 ${
                    isActive ? 'text-white' : 'text-white/60 hover:text-accent-300'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      size={19}
                      aria-hidden="true"
                      className={`transition-all duration-200 ${
                        isActive
                          ? 'text-accent-400 drop-shadow-[0_0_10px_rgb(var(--accent-400-rgb)/0.55)]'
                          : 'group-hover:scale-110'
                      }`}
                    />
                    <span className={isActive ? 'font-bold' : 'sr-only'}>{item.label}</span>
                    {isActive ? (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-gradient-to-r from-accent-600 to-accent-400 shadow-[0_-2px_12px_rgb(var(--accent-400-rgb)/0.7)]"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            </Fragment>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            aria-label="Go to dashboard"
            className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition-colors duration-150 hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-accent-400/35 bg-gradient-to-br from-accent-600 to-alt-500 text-xs font-bold uppercase tracking-wide text-white shadow-[0_0_18px_rgb(var(--accent-600-rgb)/0.35)]">
              {getInitials(user?.name)}
            </span>
            <div className="hidden max-w-[150px] leading-tight lg:block">
              <p className="truncate text-sm font-semibold text-white">{user?.name}</p>
              <p className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
                {user?.role === 'ADMIN' ? 'Admin' : `Student · Year ${user?.year}`}
              </p>
            </div>
          </Link>
          <IconButton
            label="Log out"
            variant="ghost"
            onClick={onLogout}
            className="hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

import { NavLink, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, Recycle, Search, Shield, Users, BookOpen } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/study', label: 'Study', icon: BookOpen },
  { to: '/lost-found', label: 'Lost & Found', icon: Search },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

export default function BottomNav({ user = null }) {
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
    <nav
      aria-label="Mobile primary"
      className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-1 rounded-full border border-line bg-surface/80 px-2 py-1.5 shadow-xl shadow-black/40 backdrop-blur-xl md:hidden"
    >
      {items.filter((item) => item.to !== '/dashboard' && item.to !== '/admin').map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          className={({ isActive }) =>
            `flex h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-3 transition-colors duration-150 ${
              isActive ? 'bg-accent-600/15 text-accent-400' : 'text-ink-dim hover:text-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon size={20} aria-hidden="true" />
              {isActive ? (
                <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.12em]">
                  {item.label}
                </span>
              ) : (
                <span className="sr-only">{item.label}</span>
              )}
            </>
          )}
        </NavLink>
      ))}
      <NavLink
        to={createTo}
        aria-label="Create post"
        title="Create"
        className={({ isActive }) =>
          `flex h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-3 transition-colors duration-150 ${
            isActive ? 'bg-accent-600/15 text-accent-400' : 'text-ink-dim hover:text-ink'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Recycle size={20} aria-hidden="true" />
            {isActive ? (
              <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.12em]">Create</span>
            ) : (
              <span className="sr-only">Create</span>
            )}
          </>
        )}
      </NavLink>
      {items.filter((item) => item.to === '/dashboard' || (item.to === '/admin' && item.adminOnly)).filter((item) => item.to !== '/admin' || user?.role === 'ADMIN').map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end
          className={({ isActive }) =>
            `flex h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-3 transition-colors duration-150 ${
              isActive ? 'bg-accent-600/15 text-accent-400' : 'text-ink-dim hover:text-ink'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon size={20} aria-hidden="true" />
              {isActive ? (
                <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.12em]">{item.label}</span>
              ) : (
                <span className="sr-only">{item.label}</span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

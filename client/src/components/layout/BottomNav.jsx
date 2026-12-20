import { NavLink } from 'react-router-dom';
import { BookOpen, LayoutDashboard, Recycle, Search, Shield, Users } from 'lucide-react';
import CreateMenu from './CreateMenu';

const NAV_ITEMS = [
  { to: '/home', label: 'E-waste', icon: Recycle },
  { to: '/study', label: 'Study', icon: BookOpen },
  { to: '/lost-found', label: 'Lost & Found', icon: Search },
  { to: '/teams', label: 'Teams', icon: Users },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

function BottomNavLink({ item }) {
  return (
    <NavLink
      to={item.to}
      end
      className={({ isActive }) =>
        `relative flex h-12 min-w-11 flex-col items-center justify-center gap-0.5 rounded-2xl px-2 transition-colors duration-200 ${
          isActive
            ? 'bg-gradient-to-b from-[#7c3aed]/25 to-[#6366f1]/10 text-[#e9d5ff] ring-1 ring-inset ring-[#a855f7]/35'
            : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <item.icon
            size={19}
            aria-hidden="true"
            className={`transition-transform duration-200 ${
              isActive
                ? 'text-[#a855f7] drop-shadow-[0_0_10px_rgba(168,85,247,0.55)]'
                : ''
            }`}
          />
          {isActive ? (
            <>
              <span className="text-[9px] font-black uppercase leading-none tracking-[0.08em] text-white">
                {item.label}
              </span>
              <span
                aria-hidden="true"
                className="absolute bottom-0.5 h-[2px] w-5 rounded-full bg-[#a855f7] shadow-[0_0_10px_rgba(168,85,247,0.9)]"
              />
            </>
          ) : (
            <span className="sr-only">{item.label}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

export default function BottomNav({ user = null }) {
  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === 'ADMIN');
  const primary = items.filter((item) => item.to !== '/dashboard' && item.to !== '/admin');
  const trailing = items.filter((item) => item.to === '/dashboard' || item.to === '/admin');

  return (
    <nav
      aria-label="Mobile primary"
      className="fixed bottom-[calc(0.9rem+env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-[24px] border border-white/10 bg-[#0a0a0c]/88 px-1.5 py-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65),0_0_36px_rgba(124,58,237,0.16)] backdrop-blur-2xl md:hidden"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[24px] bg-[radial-gradient(circle_at_50%_130%,rgba(124,58,237,0.28),transparent_65%)]"
      />
      {primary.map((item) => (
        <BottomNavLink key={item.to} item={item} />
      ))}
      <CreateMenu placement="up" />
      {trailing.map((item) => (
        <BottomNavLink key={item.to} item={item} />
      ))}
    </nav>
  );
}

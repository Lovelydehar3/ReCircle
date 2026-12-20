import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import MobileTopBar from './MobileTopBar';
import BottomNav from './BottomNav';

const FEED_ROUTES = new Set(['/home', '/study', '/lost-found', '/teams', '/dashboard']);

function usesOwnContainer(pathname) {
  return (
    FEED_ROUTES.has(pathname) ||
    pathname.startsWith('/post/') ||
    pathname.startsWith('/lost-found/')
  );
}

export default function AppShell({ user = null, onLogout }) {
  const { pathname } = useLocation();
  const ownContainer = usesOwnContainer(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="min-h-dvh">
      <Navbar user={user} onLogout={onLogout} />
      <MobileTopBar onLogout={onLogout} />
      <main
        id="main-content"
        className={
          ownContainer
            ? 'w-full pb-24 pt-5 md:pb-10 md:pt-6'
            : 'mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-6 md:pb-12 md:pt-10'
        }
      >
        <Outlet />
      </main>
      <BottomNav user={user} />
    </div>
  );
}

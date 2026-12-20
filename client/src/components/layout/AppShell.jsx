import { useEffect } from 'react';
import { useLocation, useOutlet } from 'react-router-dom';
import { AnimatePresence, m } from 'framer-motion';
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
  const outlet = useOutlet();
  const ownContainer = usesOwnContainer(pathname);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  return (
    <div className="relative isolate min-h-dvh">
      {/* Fixed cinematic atmosphere behind all app content */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="glow-purple left-1/2 top-[-16rem] h-[36rem] w-[72rem] max-w-[140vw] -translate-x-1/2 rounded-full blur-3xl" />
        <div className="glow-indigo right-[-14rem] top-[38%] h-[32rem] w-[32rem] rounded-full blur-3xl" />
      </div>

      <Navbar user={user} onLogout={onLogout} />
      <MobileTopBar onLogout={onLogout} />

      <main
        id="main-content"
        className={
          ownContainer
            ? 'w-full pb-28 pt-5 md:pb-12 md:pt-8'
            : 'mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 md:pt-10'
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            {outlet}
          </m.div>
        </AnimatePresence>
      </main>

      <BottomNav user={user} />
    </div>
  );
}

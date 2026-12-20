import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import MobileTopBar from './MobileTopBar';
import BottomNav from './BottomNav';

export default function AppShell({ user = null, onLogout }) {
  return (
    <div className="min-h-dvh">
      <Navbar user={user} onLogout={onLogout} />
      <MobileTopBar onLogout={onLogout} />
      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 md:px-6 md:pb-12 md:pt-10"
      >
        <Outlet />
      </main>
      <BottomNav user={user} />
    </div>
  );
}

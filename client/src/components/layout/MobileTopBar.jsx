import { Link } from 'react-router-dom';
import { LogOut, Recycle } from 'lucide-react';
import IconButton from '../ui/IconButton';
import QuickFilterLinks from './QuickFilterLinks';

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

        <div className="flex shrink-0 items-center gap-2">
          <QuickFilterLinks size="mobile" />
          <IconButton label="Log out" size="lg" onClick={onLogout}>
            <LogOut size={18} aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </header>
  );
}

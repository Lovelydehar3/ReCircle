import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Plus, Recycle, Search, Users } from 'lucide-react';

const CREATE_OPTIONS = [
  {
    to: '/create',
    label: 'E-waste',
    description: 'Sell, donate or request electronics',
    icon: Recycle,
  },
  {
    to: '/create?section=STUDY',
    label: 'Study',
    description: 'Books, notes, PYQs & drafters',
    icon: BookOpen,
  },
  {
    to: '/create/team',
    label: 'Team / Hackathon',
    description: 'Find hackathon teammates',
    icon: Users,
  },
  {
    to: '/create/lost-found',
    label: 'Lost & Found',
    description: 'Report or find a campus item',
    icon: Search,
  },
];

export default function CreateMenu({ placement = 'down' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const location = useLocation();
  const isCreateActive = location.pathname.startsWith('/create');

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const isUp = placement === 'up';

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Create post"
        title="Create"
        onClick={() => setOpen((current) => !current)}
        className={
          isUp
            ? `flex h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-2.5 transition-colors duration-200 ${
                open || isCreateActive
                  ? 'bg-gradient-to-b from-[#7c3aed]/30 to-[#6366f1]/10 text-[#5b21b6] ring-1 ring-inset ring-[#a855f7]/35'
                  : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950'
              }`
            : `relative flex h-16 items-center gap-2 px-3 text-sm font-semibold transition-colors duration-200 ${
                open || isCreateActive
                  ? 'text-white'
                  : 'text-white/55 hover:text-white'
              }`
        }
      >
        <Plus
          size={20}
          aria-hidden="true"
          className={`transition-transform duration-200 ${
            open || isCreateActive ? 'text-[#a855f7]' : ''
          }`}
          style={open ? { transform: 'rotate(45deg)' } : undefined}
        />
        {isUp ? (
          open || isCreateActive ? (
            <span className="text-[9px] font-black uppercase leading-none tracking-[0.08em] text-neutral-950">
              Create
            </span>
          ) : (
            <span className="sr-only">Create</span>
          )
        ) : open || isCreateActive ? (
          <>
            <span className="font-bold">Create</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] shadow-[0_-2px_12px_rgba(168,85,247,0.7)]"
            />
          </>
        ) : (
          <span className="sr-only">Create</span>
        )}
        {isUp && (open || isCreateActive) ? (
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 h-[2px] w-5 rounded-full bg-[#a855f7] shadow-[0_0_10px_rgba(168,85,247,0.9)]"
          />
        ) : null}
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Create options"
          className={`animate-fade-in absolute z-50 w-64 rounded-2xl border border-neutral-200 bg-white p-1.5 text-neutral-950 shadow-[0_24px_70px_rgba(0,0,0,0.7),0_0_40px_rgba(124,58,237,0.12)] backdrop-blur-2xl ${
            isUp ? 'bottom-full left-1/2 mb-3 -translate-x-1/2' : 'right-0 top-full mt-2'
          }`}
        >
          <p className="px-3 pb-1 pt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-neutral-500">
            Create
          </p>
          {CREATE_OPTIONS.map((option) => (
            <Link
              key={option.to}
              to={option.to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-[#7c3aed]/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7c3aed]/30 bg-[#7c3aed]/15 text-[#5b21b6]">
                <option.icon size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-sm font-semibold text-neutral-950">{option.label}</span>
                <span className="mt-1 block text-xs text-neutral-500">{option.description}</span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

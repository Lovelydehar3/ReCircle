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
            ? `flex h-12 min-w-12 flex-col items-center justify-center gap-0.5 rounded-full px-3 transition-colors duration-150 ${
                open || isCreateActive
                  ? 'bg-accent-600/15 text-accent-400'
                  : 'text-ink-dim hover:text-ink'
              }`
            : `relative flex h-16 items-center gap-2 px-2.5 text-sm font-medium transition-colors duration-150 ${
                open || isCreateActive ? 'text-ink' : 'text-ink-dim hover:text-ink'
              }`
        }
      >
        <Plus
          size={20}
          aria-hidden="true"
          className={
            open || isCreateActive
              ? isUp
                ? 'transition-transform duration-150'
                : 'text-accent-400 transition-transform duration-150'
              : 'transition-transform duration-150'
          }
          style={open ? { transform: 'rotate(45deg)' } : undefined}
        />
        {isUp ? (
          open || isCreateActive ? (
            <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.12em]">
              Create
            </span>
          ) : (
            <span className="sr-only">Create</span>
          )
        ) : open || isCreateActive ? (
          <>
            <span>Create</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent-500"
            />
          </>
        ) : (
          <span className="sr-only">Create</span>
        )}
      </button>

      {open ? (
        <div
          role="menu"
          aria-label="Create options"
          className={`absolute z-50 w-64 rounded-2xl border border-neutral-200 bg-white p-1.5 text-neutral-950 shadow-2xl shadow-black/50 ${
            isUp ? 'bottom-full left-1/2 mb-3 -translate-x-1/2' : 'right-0 top-full mt-2'
          }`}
        >
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4c1d95]">
            Create
          </p>
          {CREATE_OPTIONS.map((option) => (
            <Link
              key={option.to}
              to={option.to}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-[#8430f5]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5]"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8430f5]/12 text-[#7c3aed]">
                <option.icon size={18} aria-hidden="true" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block text-sm font-semibold text-neutral-950">
                  {option.label}
                </span>
                <span className="mt-0.5 block text-xs text-neutral-600">
                  {option.description}
                </span>
              </span>
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

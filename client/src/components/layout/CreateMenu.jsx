import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, ChevronRight, Plus, Recycle, Search, Users, X } from 'lucide-react';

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
  const dialogRef = useRef(null);
  const location = useLocation();
  const isCreateActive = location.pathname.startsWith('/create');

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (
        rootRef.current &&
        !rootRef.current.contains(event.target) &&
        !dialogRef.current?.contains(event.target)
      ) {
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
            ? `relative flex h-11 w-11 items-center justify-center rounded-2xl transition-colors duration-200 ${
                open || isCreateActive
                  ? 'bg-gradient-to-b from-accent-600/25 to-alt-500/10 text-accent-200 ring-1 ring-inset ring-accent-400/35'
                  : 'text-white/60 hover:bg-white/[0.05] hover:text-white'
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
            open || isCreateActive ? 'text-accent-400' : ''
          }`}
          style={open ? { transform: 'rotate(45deg)' } : undefined}
        />
        {isUp ? (
          <span className="sr-only">Create</span>
        ) : open || isCreateActive ? (
          <>
            <span className="font-bold">Create</span>
            <span
              aria-hidden="true"
              className="absolute inset-x-2 bottom-0 h-[3px] rounded-t-full bg-gradient-to-r from-accent-600 to-accent-400 shadow-[0_-2px_12px_rgb(var(--accent-400-rgb)/0.7)]"
            />
          </>
        ) : (
          <span className="sr-only">Create</span>
        )}
        {isUp && (open || isCreateActive) ? (
          <span
            aria-hidden="true"
            className="absolute bottom-1 h-[2px] w-4 rounded-full bg-accent-400 shadow-[0_0_10px_rgb(var(--accent-400-rgb)/0.9)]"
          />
        ) : null}
      </button>

      {open && isUp
        ? createPortal(
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Create a post"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            >
              <div
                ref={dialogRef}
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-sm rounded-3xl border border-neutral-200 bg-white p-5 text-neutral-950 shadow-2xl shadow-black/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-neutral-950">
                      Create a post
                    </h2>
                    <p className="mt-1 text-xs text-neutral-500">
                      Choose what you want to share on campus.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Close create menu"
                    onClick={() => setOpen(false)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 bg-neutral-100 text-neutral-600 transition-colors hover:bg-neutral-200 hover:text-neutral-950"
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-4 space-y-2.5">
                  {CREATE_OPTIONS.map((option) => (
                    <Link
                      key={option.to}
                      to={option.to}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3.5 rounded-2xl border border-neutral-200 bg-neutral-50 p-3.5 transition-colors duration-150 hover:border-accent-600/45 hover:bg-accent-600/10 active:bg-accent-600/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-accent-600/30 bg-accent-600/15 text-accent-800">
                        <option.icon size={20} aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block text-sm font-bold text-neutral-950">
                          {option.label}
                        </span>
                        <span className="mt-1 block text-xs text-neutral-500">
                          {option.description}
                        </span>
                      </span>
                      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-neutral-400" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}

      {open && !isUp ? (
        <div
          role="menu"
          aria-label="Create options"
          className="animate-fade-in absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-neutral-200 bg-white p-1.5 text-neutral-950 shadow-[0_24px_70px_rgba(0,0,0,0.7),0_0_40px_rgb(var(--accent-600-rgb)/0.12)] backdrop-blur-2xl"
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
              className="flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-accent-600/12 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
            >
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-accent-600/30 bg-accent-600/15 text-accent-800">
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

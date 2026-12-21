import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { ArrowLeft, Recycle } from 'lucide-react';
import { fadeUp } from '../lib/motion';

export default function NotFound() {
  return (
    <m.main
      {...fadeUp}
      className="relative isolate flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 text-center"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="glow-purple left-1/2 top-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
        <div className="glow-indigo bottom-[-8rem] right-[-6rem] h-[22rem] w-[22rem] rounded-full blur-3xl" />
      </div>

      <span className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-white text-accent-600 shadow-[0_0_40px_rgb(var(--accent-600-rgb)/0.5)]">
        <Recycle size={30} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.26em] text-accent-300">404</p>
      <h1 className="mt-2 max-w-lg text-3xl font-black uppercase tracking-tight text-white md:text-4xl">
        This page has been recycled
      </h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/60 sm:text-base">
        The link may be broken or the page may have moved.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-accent-600 to-alt-500 px-6 text-sm font-bold text-white shadow-[0_10px_32px_rgb(var(--accent-600-rgb)/0.4)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_14px_40px_rgb(var(--accent-600-rgb)/0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400 active:scale-95"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Back to home
      </Link>
    </m.main>
  );
}

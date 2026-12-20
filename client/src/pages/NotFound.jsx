import { Link } from 'react-router-dom';
import { ArrowLeft, Recycle } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-accent-600">
        <Recycle size={28} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-accent-300">404</p>
      <h1 className="mt-2 text-3xl font-extrabold uppercase tracking-tight text-ink md:text-4xl">
        This page has been recycled
      </h1>
      <p className="mt-3 text-base text-ink-dim">The link may be broken or the page may have moved.</p>
      <Link
        to="/"
        className="mt-8 inline-flex h-12 items-center gap-2 rounded-full bg-accent-600 px-6 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700"
      >
        <ArrowLeft size={18} aria-hidden="true" />
        Back to home
      </Link>
    </main>
  );
}

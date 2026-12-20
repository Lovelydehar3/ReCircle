import { Link } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import AuthMosaic from './AuthMosaic';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <AuthMosaic />

      <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
        <Link to="/" className="flex min-h-11 items-center gap-2.5 rounded-xl" aria-label="ReCircle home">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-accent-600 shadow-lg shadow-accent-600/20">
            <Recycle size={22} strokeWidth={2.5} aria-hidden="true" />
          </span>
          <span className="text-xl font-extrabold uppercase leading-none tracking-tight text-ink">
            ReCircle
          </span>
        </Link>

        <section className="mt-6 w-full max-w-md rounded-3xl bg-white p-6 text-neutral-950 shadow-2xl shadow-black/60 [color-scheme:light] sm:p-8">
          <header>
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-neutral-950 sm:text-[1.75rem]">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{subtitle}</p>
            ) : null}
          </header>
          {children}
        </section>

        {footer ? <p className="mt-6 text-center text-sm text-ink-dim">{footer}</p> : null}
      </main>
    </div>
  );
}

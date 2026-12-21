import { Link } from 'react-router-dom';
import { Recycle } from 'lucide-react';
import { m } from 'framer-motion';
import AuthMosaic from './AuthMosaic';
import { fadeUp } from '../../lib/motion';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <AuthMosaic />

      <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6 lg:px-10">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="glow-purple left-1/2 top-[-14rem] h-[30rem] w-[42rem] max-w-[140vw] -translate-x-1/2 rounded-full blur-3xl" />
          <div className="glow-indigo bottom-[-12rem] right-[-10rem] h-[26rem] w-[26rem] rounded-full blur-3xl" />
        </div>

        <div className="relative flex w-full max-w-md flex-col items-center">
          <Link
            to="/"
            className="group flex min-h-11 items-center gap-3 rounded-xl"
            aria-label="ReCircle home"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-accent-600 shadow-[0_0_32px_rgb(var(--accent-600-rgb)/0.5)] transition-transform duration-300 group-hover:scale-110">
              <Recycle size={24} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="text-2xl font-black uppercase leading-none tracking-[0.02em] text-white">
              ReCircle
            </span>
          </Link>

          <m.section
            {...fadeUp}
            className="relative mt-7 w-full overflow-hidden rounded-[32px] border border-neutral-200 bg-white p-6 shadow-[0_24px_60px_rgba(0,0,0,0.18)] sm:p-8"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent-400/60 to-transparent"
            />
            <header>
              <h1 className="text-2xl font-black leading-tight tracking-tight text-neutral-950 sm:text-3xl">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-2.5 text-sm leading-relaxed text-neutral-600">{subtitle}</p>
              ) : null}
            </header>
            {children}
          </m.section>

          {footer ? (
            <p className="mt-6 text-center text-sm text-white/70">{footer}</p>
          ) : null}
        </div>
      </main>
    </div>
  );
}

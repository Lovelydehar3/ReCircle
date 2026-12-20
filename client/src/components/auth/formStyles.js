export const labelClass =
  'block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-dim';

export const errorClass = 'mt-1.5 text-sm font-medium text-danger';

export function fieldClass(hasError) {
  return `block h-12 w-full rounded-xl border bg-field px-4 text-base text-ink placeholder:text-ink-dim/70 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
    hasError ? 'border-danger' : 'border-transparent hover:border-white/25'
  }`;
}

export const primaryButtonClass =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent-600 px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60';

export const textLinkClass =
  'rounded-md font-semibold text-accent-400 transition-colors duration-150 hover:text-accent-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-surface';

export function textareaClass(hasError) {
  return fieldClass(hasError).replace('h-12', 'min-h-32 py-3 leading-relaxed');
}

/* Light-surface styles used inside the white auth card (Login / Register). */
export const authLabelClass = 'block text-sm font-semibold text-neutral-900';

export const authErrorClass = 'mt-1.5 text-sm font-medium text-red-600';

export function authFieldClass(hasError) {
  return `block h-12 w-full rounded-xl border bg-white px-4 text-base text-neutral-950 placeholder:text-neutral-400 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5]/35 focus-visible:border-[#8430f5] ${
    hasError ? 'border-red-500' : 'border-neutral-300 hover:border-neutral-400'
  }`;
}

export const authPrimaryButtonClass =
  'inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#8430f5] px-5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#7323dc] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60';

export const authLinkClass =
  'rounded-md font-medium text-neutral-700 underline underline-offset-4 transition-colors duration-150 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8430f5] focus-visible:ring-offset-2 focus-visible:ring-offset-white';

export function authTextareaClass(hasError) {
  return authFieldClass(hasError).replace('h-12', 'min-h-32 py-3 leading-relaxed');
}

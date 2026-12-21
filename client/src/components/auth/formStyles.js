export const labelClass =
  'block text-[11px] font-bold uppercase tracking-[0.18em] text-neutral-600';

export const errorClass = 'mt-1.5 text-xs font-medium text-red-600 sm:text-sm';

export function fieldClass(hasError) {
  const state = hasError
    ? 'border-red-400/70 focus:border-red-500'
    : 'border-neutral-300 hover:border-neutral-400 focus:border-accent-500';
  return `block h-12 w-full rounded-xl border bg-white px-4 text-base text-neutral-950 placeholder:text-neutral-400 shadow-[inset_0_1px_0_rgba(0,0,0,0.02)] transition-all duration-200 focus:bg-white focus:outline-none focus:ring-4 focus:ring-accent-600/10 ${state}`;
}

export const primaryButtonClass =
  'btn-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-400';

export const textLinkClass =
  'rounded-md font-semibold text-accent-700 underline-offset-4 transition-colors duration-200 hover:text-accent-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

export function textareaClass(hasError) {
  return fieldClass(hasError).replace('h-12', 'min-h-32 py-3 leading-relaxed');
}

/* Auth-surface aliases (same as base now that auth card is white). */
export const authLabelClass = labelClass;
export const authErrorClass = errorClass;
export const authFieldClass = fieldClass;
export const authPrimaryButtonClass = primaryButtonClass;
export const authLinkClass =
  'rounded-md font-medium text-neutral-600 underline decoration-neutral-300 underline-offset-4 transition-colors duration-200 hover:text-neutral-950 hover:decoration-accent-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white';
export const authTextareaClass = textareaClass;

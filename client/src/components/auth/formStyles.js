export const labelClass =
  'block text-[11px] font-bold uppercase tracking-[0.18em] text-white/65';

export const errorClass = 'mt-1.5 text-xs font-medium text-red-400 sm:text-sm';

export function fieldClass(hasError) {
  const state = hasError
    ? 'border-red-400/70 focus:border-red-400'
    : 'border-white/10 hover:border-white/20 focus:border-[#8b5cf6]/80';
  return `block h-12 w-full rounded-xl border bg-white/[0.04] px-4 text-base text-white placeholder:text-white/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-all duration-200 [color-scheme:dark] focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-[#7c3aed]/25 focus:shadow-[0_0_24px_rgba(124,58,237,0.18)] ${state}`;
}

export const primaryButtonClass =
  'btn-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a855f7]';

export const textLinkClass =
  'rounded-md font-semibold text-[#c4b5fd] underline-offset-4 transition-colors duration-200 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0f]';

export function textareaClass(hasError) {
  return fieldClass(hasError).replace('h-12', 'min-h-32 py-3 leading-relaxed');
}

/* Auth-surface aliases (kept for existing imports; the auth card is dark glass too). */
export const authLabelClass = labelClass;

export const authErrorClass = errorClass;

export const authFieldClass = fieldClass;

export const authPrimaryButtonClass = primaryButtonClass;

export const authLinkClass =
  'rounded-md font-medium text-white/75 underline decoration-white/25 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-[#a855f7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a855f7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d0d0f]';

export const authTextareaClass = textareaClass;

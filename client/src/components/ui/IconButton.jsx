const BASE =
  'inline-flex shrink-0 items-center justify-center border backdrop-blur-xl transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  default:
    'border-white/10 bg-white/[0.04] text-white/70 hover:border-white/25 hover:bg-white/[0.07] hover:text-white',
  accent:
    'border-transparent bg-gradient-to-r from-accent-600 to-alt-500 text-white shadow-[0_8px_24px_rgb(var(--accent-600-rgb)/0.3)] hover:brightness-110 hover:shadow-[0_10px_30px_rgb(var(--accent-600-rgb)/0.45)]',
  ghost: 'border-transparent bg-transparent text-white/60 hover:bg-white/[0.06] hover:text-white',
  danger:
    'border-red-500/25 bg-red-500/10 text-red-400 hover:border-red-500/40 hover:bg-red-500/20 hover:text-red-300',
};

const SIZES = {
  sm: 'h-9 w-9 rounded-lg',
  md: 'h-10 w-10 rounded-xl',
  lg: 'h-11 w-11 rounded-xl',
};

export default function IconButton({
  label,
  children,
  variant = 'default',
  size = 'md',
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={`${BASE} ${VARIANTS[variant] || VARIANTS.default} ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

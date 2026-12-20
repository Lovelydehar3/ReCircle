const BASE =
  'inline-flex shrink-0 items-center justify-center border transition-colors duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50';

const VARIANTS = {
  default: 'border-line bg-surface-2 text-ink-dim hover:bg-surface hover:text-ink',
  accent: 'border-transparent bg-accent-600/15 text-accent-400 hover:bg-accent-600/25 hover:text-accent-300',
  ghost: 'border-transparent bg-transparent text-ink-dim hover:bg-surface-2 hover:text-ink',
  danger: 'border-line bg-surface-2 text-ink-dim hover:bg-surface hover:text-danger',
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
